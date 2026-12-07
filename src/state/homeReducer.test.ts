import { describe, expect, test } from 'vitest';
import { INITIAL_STATE } from '../data/devices';
import { homeReducer } from './homeReducer';

const state = INITIAL_STATE;

describe('homeReducer', () => {
  test('UPDATE_LIGHT yalnızca hedef ışığı değiştirir ve önceki durumu bozmaz', () => {
    const next = homeReducer(state, { type: 'UPDATE_LIGHT', id: 'kitchen', patch: { isOn: true } });
    expect(next.lights.kitchen.isOn).toBe(true);
    expect(next.lights.bedroom).toBe(state.lights.bedroom);
    expect(state.lights.kitchen.isOn).toBe(false);
  });

  test('UPDATE_DEVICE tek nesneli kategoriyi günceller', () => {
    const next = homeReducer(state, { type: 'UPDATE_DEVICE', category: 'thermostat', patch: { temperature: 25 } });
    expect(next.thermostat).toEqual({ ...state.thermostat, temperature: 25 });
  });

  test('sistemi kurmak tüm kapıları kilitler, devre dışı bırakmak kilitlere dokunmaz', () => {
    const unlocked = homeReducer(state, { type: 'UPDATE_DOOR', id: 'main', patch: { isLocked: false } });
    const armed = homeReducer(unlocked, { type: 'SET_SECURITY_ARMED', armed: true });
    expect(armed.security.isArmed).toBe(true);
    expect(Object.values(armed.doors).every((d) => d.isLocked)).toBe(true);

    const reopened = homeReducer(armed, { type: 'UPDATE_DOOR', id: 'main', patch: { isLocked: false } });
    const disarmed = homeReducer(reopened, { type: 'SET_SECURITY_ARMED', armed: false });
    expect(disarmed.doors.main.isLocked).toBe(false);
  });

  test('acil durum alarmı listenin başına eklenir, sistem kurulur, kapılar kilitlenmez', () => {
    const unlocked = homeReducer(state, { type: 'UPDATE_DOOR', id: 'main', patch: { isLocked: false } });
    const alert = { id: 99, type: 'fire' as const, location: 'Mutfak', time: '10:00', status: 'active' as const };
    const next = homeReducer(unlocked, { type: 'TRIGGER_EMERGENCY', alert });
    expect(next.security.alerts[0]).toBe(alert);
    expect(next.security.isArmed).toBe(true);
    expect(next.doors.main.isLocked).toBe(false);
  });

  test('sahne etkinleştirmek yalnızca o sahneyi aktif yapar', () => {
    const party = homeReducer(state, { type: 'ACTIVATE_SCENE', scene: 'party' });
    const movie = homeReducer(party, { type: 'ACTIVATE_SCENE', scene: 'movie' });
    const active = Object.entries(movie.scenes)
      .filter(([, s]) => s.active)
      .map(([id]) => id);
    expect(active).toEqual(['movie']);
  });

  test('film modu ışıkları kısar ve TV yi açar', () => {
    const next = homeReducer(state, { type: 'ACTIVATE_SCENE', scene: 'movie' });
    expect(Object.values(next.lights).every((l) => l.isOn && l.brightness === 20)).toBe(true);
    expect(next.smartDevices.smartTV.isOn).toBe(true);
  });

  test('evden çıkış modu ışıkları ve termostatı kapatır, sistemi kurar', () => {
    const lit = homeReducer(state, { type: 'SET_ALL_LIGHTS', patch: { isOn: true } });
    const next = homeReducer(lit, { type: 'ACTIVATE_SCENE', scene: 'away' });
    expect(Object.values(next.lights).some((l) => l.isOn)).toBe(false);
    expect(next.thermostat.isOn).toBe(false);
    expect(next.security.isArmed).toBe(true);
  });

  test('kural ekleme, güncelleme, açma/kapama ve silme', () => {
    const rule = { ...state.rules[0], id: 'new', name: 'Yeni' };
    const added = homeReducer(state, { type: 'SAVE_RULE', rule });
    expect(added.rules).toHaveLength(state.rules.length + 1);

    const updated = homeReducer(added, { type: 'SAVE_RULE', rule: { ...rule, name: 'Güncel' } });
    expect(updated.rules).toHaveLength(added.rules.length);
    expect(updated.rules.find((r) => r.id === 'new')?.name).toBe('Güncel');

    const toggled = homeReducer(updated, { type: 'TOGGLE_RULE', id: 'new' });
    expect(toggled.rules.find((r) => r.id === 'new')?.enabled).toBe(!rule.enabled);

    const deleted = homeReducer(toggled, { type: 'DELETE_RULE', id: 'new' });
    expect(deleted.rules.some((r) => r.id === 'new')).toBe(false);
  });

  test('simülasyon hızı ve çalışma durumu', () => {
    const next = homeReducer(homeReducer(state, { type: 'SET_SIM_SPEED', speed: 60 }), {
      type: 'SET_SIM_RUNNING',
      running: false
    });
    expect(next.sim).toMatchObject({ speed: 60, running: false });
  });

  test('sistemi devre dışı bırakmak aktif alarmları çözüldü yapar', () => {
    const armed = homeReducer(state, { type: 'SET_SECURITY_ARMED', armed: true });
    expect(armed.security.alerts.some((a) => a.status === 'active')).toBe(true);
    const disarmed = homeReducer(armed, { type: 'SET_SECURITY_ARMED', armed: false });
    expect(disarmed.security.alerts.every((a) => a.status === 'resolved')).toBe(true);
  });
});
