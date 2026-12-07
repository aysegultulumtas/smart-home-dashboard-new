import { describe, expect, test } from 'vitest';
import { INITIAL_STATE } from '../data/devices';
import { simulate } from '../simulation/engine';
import type { HomeState, Rule } from '../types';
import { conditionsHold, evaluateRules, snapshotMetrics } from './engine';

const rule = (patch: Partial<Rule>): Rule => ({
  id: 'test',
  name: 'Test',
  category: 'konfor',
  enabled: true,
  trigger: { kind: 'time', at: '12:00' },
  conditions: [],
  conditionMode: 'all',
  actions: [{ kind: 'device', device: 'light:kitchen', on: true }],
  lastFired: null,
  ...patch
});

const withRules = (rules: Rule[], time: Date, patch: Partial<HomeState> = {}): HomeState => ({
  ...INITIAL_STATE,
  rules,
  sim: { ...INITIAL_STATE.sim, time: time.getTime() },
  ...patch
});

describe('kural motoru', () => {
  test('saat tetikleyicisi tam o dakikada bir kez çalışır', () => {
    const start = withRules([rule({})], new Date(2026, 0, 5, 11, 58));
    const end = simulate(start, 5, 1);
    expect(end.lights.kitchen.isOn).toBe(true);
    expect(end.rules[0].lastFired).toBe(new Date(2026, 0, 5, 12, 0).getTime());
    expect(end.log.filter((l) => l.kind === 'rule')).toHaveLength(1);
  });

  test('kapalı kural çalışmaz', () => {
    const start = withRules([rule({ enabled: false })], new Date(2026, 0, 5, 11, 58));
    expect(simulate(start, 5, 1).lights.kitchen.isOn).toBe(false);
  });

  test('hafta içi koşulu cumartesi sağlanmaz', () => {
    const weekdays = rule({ conditions: [{ kind: 'weekdays' }] });
    const saturday = withRules([weekdays], new Date(2026, 0, 10, 11, 58));
    const monday = withRules([weekdays], new Date(2026, 0, 12, 11, 58));
    expect(simulate(saturday, 5, 1).lights.kitchen.isOn).toBe(false);
    expect(simulate(monday, 5, 1).lights.kitchen.isOn).toBe(true);
  });

  test('VE / VEYA koşul birleştirme', () => {
    const s = withRules([], new Date(2026, 0, 10, 20, 0)); // cumartesi 20:00
    const conditions: Rule['conditions'] = [{ kind: 'weekdays' }, { kind: 'timeRange', from: '18:00', to: '07:00' }];
    expect(conditionsHold(rule({ conditions, conditionMode: 'all' }), s)).toBe(false);
    expect(conditionsHold(rule({ conditions, conditionMode: 'any' }), s)).toBe(true);
  });

  test('eşik tetikleyicisi yalnızca eşik aşıldığı anda çalışır', () => {
    const threshold = rule({
      trigger: { kind: 'threshold', metric: 'insideTemp', op: '<', value: 18 },
      actions: [{ kind: 'setTemp', device: 'thermostat', value: 22 }]
    });
    const s = withRules([threshold], new Date(2026, 0, 5, 3, 0), {
      weather: { ...INITIAL_STATE.weather, inside: 17.9 }
    });
    const prevAbove = { ...snapshotMetrics(s), insideTemp: 18.1 };
    const prevBelow = { ...snapshotMetrics(s), insideTemp: 17.95 };

    const crossed = evaluateRules(s, prevAbove, []);
    expect(crossed.firings).toHaveLength(1);
    expect(crossed.state.thermostat).toMatchObject({ isOn: true, temperature: 22 });

    expect(evaluateRules(s, prevBelow, []).firings).toHaveLength(0);
  });

  test('hareket olayı, olayın olduğu odanın ışığını açar', () => {
    const motion = rule({
      trigger: { kind: 'event', event: 'motion' },
      actions: [{ kind: 'eventRoomLight', on: true }]
    });
    const s = withRules([motion], new Date(2026, 0, 5, 21, 0));
    const result = evaluateRules(s, snapshotMetrics(s), [{ kind: 'motion', room: 'bedroom' }]);
    expect(result.state.lights.bedroom.isOn).toBe(true);
    expect(result.state.lights.kitchen.isOn).toBe(false);
    expect(result.firings[0].message).toContain('yatak odası ışığını aç');
  });

  test('varsayılan "Gece güvenliği" kuralı 23:00 te sistemi kurar', () => {
    const start = { ...INITIAL_STATE, sim: { ...INITIAL_STATE.sim, time: new Date(2026, 0, 5, 22, 55).getTime() } };
    const end = simulate(start, 10, 1);
    expect(end.security.isArmed).toBe(true);
    expect(Object.values(end.doors).every((d) => d.isLocked)).toBe(true);
  });

  test('varsayılan "Enerji tasarrufu" kuralı 5 kW aşılınca yükleri kapatıp eko moda geçer', () => {
    const sd = INITIAL_STATE.smartDevices;
    const start = {
      ...INITIAL_STATE,
      sim: { ...INITIAL_STATE.sim, time: new Date(2026, 0, 5, 12, 0).getTime() },
      smartDevices: {
        ...sd,
        waterHeater: { ...sd.waterHeater, isOn: true },
        coffee: { ...sd.coffee, isOn: true },
        dishwasher: { ...sd.dishwasher, isOn: true },
        washingMachine: { ...sd.washingMachine, isOn: true }
      }
    };
    // İlk dakika metrik anlık görüntüsünü alır; aşım, önceki değer eşiğin altındayken olmalı.
    const primed = { ...start, sim: { ...start.sim, lastMetrics: { ...snapshotMetrics(start), power: 1 } } };
    const end = simulate(primed, 1, 1);
    expect(end.smartDevices.waterHeater.isOn).toBe(false);
    expect(end.smartDevices.coffee.isOn).toBe(false);
    expect(end.powerMode.mode).toBe('eco');
  });

  test('varsayılan kurallarla gece kurulan sistem sabah 07:00 de kapanır', () => {
    const start = { ...INITIAL_STATE, sim: { ...INITIAL_STATE.sim, time: new Date(2026, 0, 5, 22, 0).getTime() } };
    const night = simulate(start, 3 * 60, 3); // 01:00
    expect(night.security.isArmed).toBe(true);
    const morning = simulate(night, 6 * 60 + 30, 3); // 07:30
    expect(morning.security.isArmed).toBe(false);
    expect(morning.security.alerts.some((a) => a.status === 'active')).toBe(false);
  });
});
