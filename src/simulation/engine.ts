import { evaluateRules, snapshotMetrics } from '../rules/engine';
import { homeReducer, type HomeAction } from '../state/homeReducer';
import type { DoorId, HomeState, LightId, LogEntry, SecurityAlert, SensorEvent } from '../types';
import { isCooling, isHeating, rawPowerKw, totalPowerKw } from './power';
import { MINUTE_MS, dateKey, formatClock, minuteOfDay } from './time';

/** Seed'li sözde rastgele sayı üreteci (mulberry32): aynı seed aynı simülasyonu üretir, reducer saf kalır. */
export const createRng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Rng = () => number;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const pick = <T>(items: readonly T[], rng: Rng): T => items[Math.floor(rng() * items.length)];

// Fiziksel model sabitleri (dakika başına)
const INSULATION_LEAK = 0.002; // iç sıcaklığın dış sıcaklığa yaklaşma oranı
const HEATING_RATE = 0.05; // °C
const COOLING_RATE = 0.06; // °C
const MOTION_PROBABILITY = 0.01;
const DOOR_PROBABILITY = 0.002;
const SAMPLE_EVERY_MIN = 15;
const MAX_SAMPLES = (24 * 60) / SAMPLE_EVERY_MIN;
const MAX_DAYS = 30;
const MAX_LOG = 100;
const MAX_ALERTS = 30;

const ROOMS: LightId[] = ['livingRoom', 'kitchen', 'bedroom', 'bathroom'];
const DOORS: DoorId[] = ['main', 'backyard'];
const ROOM_NAMES: Record<LightId, string> = {
  livingRoom: 'Oturma Odası',
  kitchen: 'Mutfak',
  bedroom: 'Yatak Odası',
  bathroom: 'Banyo'
};

/** Gün içinde 03:00'te en düşük (8 °C), 15:00'te en yüksek (20 °C) olan dış sıcaklık. */
export const outsideTemperature = (time: number) => {
  const hour = minuteOfDay(time) / 60;
  return 14 + 6 * Math.sin((2 * Math.PI * (hour - 9)) / 24);
};

const airQualityLabel = (aqi: number) => (aqi < 50 ? 'İyi' : aqi < 100 ? 'Orta' : 'Kötü');

const stepClimate = (s: HomeState, time: number, rng: Rng): HomeState => {
  const outside = outsideTemperature(time);
  let inside = s.weather.inside + (outside - s.weather.inside) * INSULATION_LEAK;
  if (isHeating(s)) inside += HEATING_RATE;
  if (isCooling(s)) inside -= COOLING_RATE;

  const aqiDelta = s.smartDevices.airPurifier.isOn ? -1.5 : (rng() - 0.4) * 1.2;
  const aqi = clamp(s.weather.aqi + aqiDelta, 5, 200);
  const humidity = clamp(s.weather.humidity + (rng() - 0.5) * 0.4, 30, 70);
  const hour = minuteOfDay(time) / 60;

  return {
    ...s,
    weather: {
      ...s.weather,
      inside,
      outside,
      humidity,
      aqi,
      airQuality: airQualityLabel(aqi),
      forecast: hour >= 7 && hour < 19 ? 'Güneşli' : 'Açık'
    }
  };
};

const stepVacuum = (s: HomeState): { state: HomeState; message?: string } => {
  const v = s.robotVacuum;
  if (v.status === 'cleaning') {
    const batteryLevel = v.batteryLevel - 0.4;
    const cleanedArea = v.cleanedArea + 1.2;
    if (cleanedArea >= v.totalArea) {
      return {
        state: {
          ...s,
          robotVacuum: { ...v, batteryLevel, cleanedArea: 0, isOn: false, status: 'charging', isCharging: true }
        },
        message: 'Robot süpürge temizliği tamamladı, şarja döndü'
      };
    }
    if (batteryLevel <= 15) {
      return {
        state: {
          ...s,
          robotVacuum: { ...v, batteryLevel, cleanedArea, isOn: false, status: 'charging', isCharging: true }
        },
        message: 'Robot süpürgenin bataryası azaldı, şarja döndü'
      };
    }
    return { state: { ...s, robotVacuum: { ...v, batteryLevel, cleanedArea } } };
  }
  if (v.status === 'charging') {
    const batteryLevel = Math.min(100, v.batteryLevel + 0.8);
    const done = batteryLevel >= 100;
    return {
      state: { ...s, robotVacuum: { ...v, batteryLevel, status: done ? 'idle' : 'charging', isCharging: !done } }
    };
  }
  return { state: s };
};

const generateEvents = (rng: Rng): SensorEvent[] => {
  const events: SensorEvent[] = [];
  if (rng() < MOTION_PROBABILITY) events.push({ kind: 'motion', room: pick(ROOMS, rng) });
  if (rng() < DOOR_PROBABILITY) events.push({ kind: 'door', door: pick(DOORS, rng) });
  return events;
};

/** Sistem kuruluyken gelen sensör olayları alarm üretir. */
const raiseAlerts = (s: HomeState, events: SensorEvent[]): { state: HomeState; messages: string[] } => {
  if (!s.security.isArmed || events.length === 0) return { state: s, messages: [] };
  let nextId = Math.max(0, ...s.security.alerts.map((a) => a.id)) + 1;
  const time = formatClock(s.sim.time);
  const alerts: SecurityAlert[] = events.map((e) => ({
    id: nextId++,
    type: e.kind,
    location: e.kind === 'motion' ? ROOM_NAMES[e.room] : s.doors[e.door].name,
    time,
    status: 'active'
  }));
  return {
    state: {
      ...s,
      security: { ...s.security, alerts: [...alerts.reverse(), ...s.security.alerts].slice(0, MAX_ALERTS) }
    },
    messages: alerts.map((a) => `Güvenlik alarmı: ${a.type === 'motion' ? 'hareket' : 'kapı açıldı'} (${a.location})`)
  };
};

const accumulateEnergy = (s: HomeState, previousTime: number): HomeState => {
  const kwh = totalPowerKw(s) / 60;
  const savedKwh = s.powerMode.mode === 'eco' ? (rawPowerKw(s) - totalPowerKw(s)) / 60 : 0;
  let { todayKwh, bucketKwh, bucketMinutes, samples, days } = s.energy;

  if (dateKey(s.sim.time) !== dateKey(previousTime)) {
    days = [...days, { date: dateKey(previousTime), kwh: todayKwh }].slice(-MAX_DAYS);
    todayKwh = 0;
  }
  todayKwh += kwh;
  bucketKwh += kwh;
  bucketMinutes += 1;
  if (minuteOfDay(s.sim.time) % SAMPLE_EVERY_MIN === 0) {
    samples = [...samples, { time: s.sim.time, kw: bucketKwh / (bucketMinutes / 60) }].slice(-MAX_SAMPLES);
    bucketKwh = 0;
    bucketMinutes = 0;
  }
  return {
    ...s,
    energy: {
      ...s.energy,
      todayKwh,
      bucketKwh,
      bucketMinutes,
      samples,
      days,
      ecoSavedKwh: s.energy.ecoSavedKwh + savedKwh
    }
  };
};

const appendLog = (s: HomeState, entries: Omit<LogEntry, 'id'>[]): HomeState => {
  if (entries.length === 0) return s;
  let nextId = (s.log[0]?.id ?? 0) + 1;
  const created = entries.map((e) => ({ ...e, id: nextId++ })).reverse();
  return { ...s, log: [...created, ...s.log].slice(0, MAX_LOG) };
};

/** Simülasyonu bir dakika ilerletir: iklim, cihazlar, sensör olayları, enerji ve kurallar. */
export const simulateMinute = (state: HomeState, rng: Rng): HomeState => {
  const previousMetrics = state.sim.lastMetrics ?? snapshotMetrics(state);
  const previousTime = state.sim.time;
  const time = previousTime + MINUTE_MS;

  let s: HomeState = { ...state, sim: { ...state.sim, time } };
  s = stepClimate(s, time, rng);

  const vacuum = stepVacuum(s);
  s = vacuum.state;

  const events = generateEvents(rng);
  const alerts = raiseAlerts(s, events);
  s = alerts.state;

  const rules = evaluateRules(s, previousMetrics, events);
  s = rules.state;

  s = accumulateEnergy(s, previousTime);
  s = { ...s, sim: { ...s.sim, lastMetrics: snapshotMetrics(s) } };

  return appendLog(s, [
    ...(vacuum.message ? [{ time, kind: 'device' as const, message: vacuum.message }] : []),
    ...alerts.messages.map((message) => ({ time, kind: 'security' as const, message })),
    ...rules.firings.map((f) => ({ time, kind: 'rule' as const, message: f.message }))
  ]);
};

export const simulate = (state: HomeState, minutes: number, seed: number): HomeState => {
  const rng = createRng(seed);
  let s = state;
  for (let i = 0; i < minutes; i++) s = simulateMinute(s, rng);
  return s;
};

export type AppAction = HomeAction | { type: 'TICK'; minutes: number; seed: number };

export const rootReducer = (state: HomeState, action: AppAction): HomeState =>
  action.type === 'TICK' ? simulate(state, action.minutes, action.seed) : homeReducer(state, action);
