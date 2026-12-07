import { describe, expect, test } from 'vitest';
import { INITIAL_STATE } from '../data/devices';
import type { HomeState } from '../types';
import { simulate } from './engine';
import { totalPowerKw } from './power';

/** Kurallar kapalı, belirli bir yerel saatte başlayan durum. */
const at = (y: number, mo: number, d: number, h: number, mi = 0, patch: Partial<HomeState> = {}): HomeState => ({
  ...INITIAL_STATE,
  rules: INITIAL_STATE.rules.map((r) => ({ ...r, enabled: false })),
  sim: { ...INITIAL_STATE.sim, time: new Date(y, mo, d, h, mi).getTime() },
  ...patch
});

describe('simülasyon motoru', () => {
  test('aynı seed aynı sonucu üretir (saf ve tekrarlanabilir)', () => {
    const start = at(2026, 0, 5, 12);
    expect(simulate(start, 120, 42)).toEqual(simulate(start, 120, 42));
  });

  test('saat dakika dakika ilerler', () => {
    const start = at(2026, 0, 5, 12);
    expect(simulate(start, 90, 1).sim.time - start.sim.time).toBe(90 * 60_000);
  });

  test('ısıtma yokken iç sıcaklık soğuk dış havaya doğru düşer', () => {
    const start = at(2026, 0, 5, 0, 0, { weather: { ...INITIAL_STATE.weather, inside: 22 } });
    expect(simulate(start, 6 * 60, 1).weather.inside).toBeLessThan(20);
  });

  test('termostat açıkken iç sıcaklık hedefe çıkar ve orada kalır', () => {
    const start = at(2026, 0, 5, 0, 0, {
      weather: { ...INITIAL_STATE.weather, inside: 16 },
      thermostat: { ...INITIAL_STATE.thermostat, isOn: true, temperature: 21 }
    });
    const end = simulate(start, 4 * 60, 1);
    expect(end.weather.inside).toBeGreaterThan(20.5);
    expect(end.weather.inside).toBeLessThan(21.5);
  });

  test('enerji, anlık gücün zamana göre toplamıdır', () => {
    const start = at(2026, 0, 5, 10, 0, { energy: { ...INITIAL_STATE.energy } });
    const kw = totalPowerKw(start);
    const end = simulate(start, 60, 1);
    expect(end.energy.todayKwh).toBeCloseTo(kw, 5);
    expect(end.energy.samples).toHaveLength(4);
  });

  test('gece yarısı günlük toplam kaydedilir ve sayaç sıfırlanır', () => {
    const start = at(2026, 0, 5, 23, 0);
    const end = simulate(start, 120, 1);
    expect(end.energy.days.map((d) => d.date)).toEqual(['2026-01-05']);
    expect(end.energy.days[0].kwh).toBeGreaterThan(0);
    expect(end.energy.todayKwh).toBeLessThan(end.energy.days[0].kwh * 1.5);
  });

  test('eko mod tüketimi düşürür ve tasarrufu sayar', () => {
    const on = {
      ...INITIAL_STATE.smartDevices,
      waterHeater: { ...INITIAL_STATE.smartDevices.waterHeater, isOn: true }
    };
    const normal = simulate(at(2026, 0, 5, 10, 0, { smartDevices: on }), 60, 1);
    const eco = simulate(at(2026, 0, 5, 10, 0, { smartDevices: on, powerMode: { mode: 'eco' } }), 60, 1);
    expect(eco.energy.todayKwh).toBeLessThan(normal.energy.todayKwh);
    expect(eco.energy.ecoSavedKwh).toBeCloseTo(normal.energy.todayKwh - eco.energy.todayKwh, 5);
  });

  test('robot süpürge temizlerken batarya azalır, bitince şarja döner', () => {
    const start = at(2026, 0, 5, 10, 0, {
      robotVacuum: { ...INITIAL_STATE.robotVacuum, isOn: true, status: 'cleaning', batteryLevel: 100, cleanedArea: 0 }
    });
    const mid = simulate(start, 30, 1);
    expect(mid.robotVacuum.batteryLevel).toBeLessThan(100);
    const end = simulate(start, 200, 1);
    expect(end.robotVacuum.status).not.toBe('cleaning');
    expect(end.log.some((l) => l.message.includes('Robot süpürge'))).toBe(true);
  });

  test('sistem kuruluyken sensör olayları alarm üretir', () => {
    const armed = at(2026, 0, 5, 10, 0, { security: { ...INITIAL_STATE.security, isArmed: true, alerts: [] } });
    const end = simulate(armed, 24 * 60, 7);
    expect(end.security.alerts.length).toBeGreaterThan(0);
    expect(end.log.some((l) => l.kind === 'security')).toBe(true);
  });

  test('dilim ortasında başlayan ilk ölçüm, geçen dakikalara göre ortalanır', () => {
    const start = at(2026, 0, 5, 10, 7);
    const kw = totalPowerKw(start);
    const end = simulate(start, 8, 1); // 10:15'te ilk ölçüm, yalnızca 8 dakikalık veri
    expect(end.energy.samples).toHaveLength(1);
    expect(end.energy.samples[0].kw).toBeCloseTo(kw, 5);
  });
});
