import { homeReducer, type HomeAction } from '../state/homeReducer';
import { totalPowerKw } from '../simulation/power';
import { inClockRange, isWeekday, minuteOfDay, parseClock } from '../simulation/time';
import type {
  Comparison,
  DeviceKey,
  HomeState,
  LightId,
  Metric,
  Rule,
  RuleAction,
  RuleCondition,
  SensorEvent,
  SwitchableSmartDeviceId
} from '../types';
import { describeAction } from './describe';

export const METRICS: Metric[] = ['power', 'insideTemp', 'outsideTemp', 'humidity', 'aqi', 'battery'];

export const metricValue = (s: HomeState, metric: Metric): number => {
  switch (metric) {
    case 'power':
      return totalPowerKw(s);
    case 'insideTemp':
      return s.weather.inside;
    case 'outsideTemp':
      return s.weather.outside;
    case 'humidity':
      return s.weather.humidity;
    case 'aqi':
      return s.weather.aqi;
    case 'battery':
      return s.robotVacuum.batteryLevel;
  }
};

export const snapshotMetrics = (s: HomeState): Record<Metric, number> =>
  Object.fromEntries(METRICS.map((m) => [m, metricValue(s, m)])) as Record<Metric, number>;

const compare = (value: number, op: Comparison, target: number) => (op === '>' ? value > target : value < target);

export const deviceAction = (device: DeviceKey, on: boolean): HomeAction => {
  if (device === 'allLights') return { type: 'SET_ALL_LIGHTS', patch: { isOn: on } };
  if (device.startsWith('light:')) {
    return { type: 'UPDATE_LIGHT', id: device.slice('light:'.length) as LightId, patch: { isOn: on } };
  }
  if (device === 'thermostat' || device === 'airConditioner') {
    return { type: 'UPDATE_DEVICE', category: device, patch: { isOn: on } };
  }
  if (device === 'robotVacuum') {
    return {
      type: 'UPDATE_DEVICE',
      category: 'robotVacuum',
      patch: on ? { isOn: true, status: 'cleaning', isCharging: false } : { isOn: false, status: 'idle' }
    };
  }
  return { type: 'UPDATE_SMART_DEVICE', id: device as SwitchableSmartDeviceId, patch: { isOn: on } };
};

export const toHomeActions = (action: RuleAction, event: SensorEvent | undefined): HomeAction[] => {
  switch (action.kind) {
    case 'device':
      return [deviceAction(action.device, action.on)];
    case 'setTemp':
      return [{ type: 'UPDATE_DEVICE', category: action.device, patch: { isOn: true, temperature: action.value } }];
    case 'scene':
      return [{ type: 'ACTIVATE_SCENE', scene: action.scene }];
    case 'arm':
      return [{ type: 'SET_SECURITY_ARMED', armed: action.armed }];
    case 'powerMode':
      return [{ type: 'UPDATE_DEVICE', category: 'powerMode', patch: { mode: action.mode } }];
    case 'eventRoomLight':
      return event?.kind === 'motion' ? [{ type: 'UPDATE_LIGHT', id: event.room, patch: { isOn: action.on } }] : [];
  }
};

const conditionHolds = (c: RuleCondition, s: HomeState): boolean => {
  switch (c.kind) {
    case 'metric':
      return compare(metricValue(s, c.metric), c.op, c.value);
    case 'timeRange':
      return inClockRange(s.sim.time, c.from, c.to);
    case 'weekdays':
      return isWeekday(s.sim.time);
    case 'armed':
      return s.security.isArmed === c.armed;
  }
};

export const conditionsHold = (rule: Rule, s: HomeState): boolean => {
  if (rule.conditions.length === 0) return true;
  const results = rule.conditions.map((c) => conditionHolds(c, s));
  return rule.conditionMode === 'all' ? results.every(Boolean) : results.some(Boolean);
};

/**
 * Tetikleyici bu dakikada ateşlendi mi? Ateşlendiyse tetikleyen olayı (varsa) döner.
 * Eşik tetikleyicisi yalnızca eşiğin aşıldığı anda ateşlenir (kenar tetikleme), eşik üstünde kaldıkça tekrar etmez.
 */
const triggerFires = (
  rule: Rule,
  s: HomeState,
  previous: Record<Metric, number>,
  events: SensorEvent[]
): { fired: boolean; event?: SensorEvent } => {
  const t = rule.trigger;
  switch (t.kind) {
    case 'time':
      return { fired: minuteOfDay(s.sim.time) === parseClock(t.at) };
    case 'event': {
      const event = events.find((e) => e.kind === t.event);
      return { fired: event !== undefined, event };
    }
    case 'threshold':
      return { fired: !compare(previous[t.metric], t.op, t.value) && compare(metricValue(s, t.metric), t.op, t.value) };
  }
};

export interface RuleFiring {
  rule: Rule;
  message: string;
}

/**
 * Etkin kuralları sırayla değerlendirir ve ateşlenenlerin aksiyonlarını uygular.
 * `previous`, bir önceki dakikanın metrik değerleridir.
 */
export const evaluateRules = (
  state: HomeState,
  previous: Record<Metric, number>,
  events: SensorEvent[]
): { state: HomeState; firings: RuleFiring[] } => {
  let next = state;
  const firings: RuleFiring[] = [];

  for (const rule of state.rules) {
    if (!rule.enabled) continue;
    const { fired, event } = triggerFires(rule, next, previous, events);
    if (!fired || !conditionsHold(rule, next)) continue;

    next = rule.actions.flatMap((a) => toHomeActions(a, event)).reduce(homeReducer, next);
    next = { ...next, rules: next.rules.map((r) => (r.id === rule.id ? { ...r, lastFired: next.sim.time } : r)) };
    firings.push({
      rule,
      message: `"${rule.name}" çalıştı: ${rule.actions.map((a) => describeAction(a, event)).join(', ')}`
    });
  }
  return { state: next, firings };
};
