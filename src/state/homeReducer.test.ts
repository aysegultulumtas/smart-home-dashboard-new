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
    expect(Object.values(armed.doors).every(d => d.isLocked)).toBe(true);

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
    const active = Object.entries(movie.scenes).filter(([, s]) => s.active).map(([id]) => id);
    expect(active).toEqual(['movie']);
  });

  test('film modu ışıkları kısar ve TV yi açar', () => {
    const next = homeReducer(state, { type: 'ACTIVATE_SCENE', scene: 'movie' });
    expect(Object.values(next.lights).every(l => l.isOn && l.brightness === 20)).toBe(true);
    expect(next.smartDevices.smartTV.isOn).toBe(true);
  });

  test('evden çıkış modu ışıkları ve termostatı kapatır, sistemi kurar', () => {
    const lit = homeReducer(state, { type: 'SET_ALL_LIGHTS', patch: { isOn: true } });
    const next = homeReducer(lit, { type: 'ACTIVATE_SCENE', scene: 'away' });
    expect(Object.values(next.lights).some(l => l.isOn)).toBe(false);
    expect(next.thermostat.isOn).toBe(false);
    expect(next.security.isArmed).toBe(true);
  });
});
