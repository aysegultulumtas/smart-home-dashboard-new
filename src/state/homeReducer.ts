import type {
  Door, DoorId, HomeState, Light, LightId, SceneId, SecurityAlert,
  SingleDeviceCategory, SmartDevices, SwitchableSmartDeviceId
} from '../types';

export type HomeAction =
  | { [K in SingleDeviceCategory]: { type: 'UPDATE_DEVICE'; category: K; patch: Partial<HomeState[K]> } }[SingleDeviceCategory]
  | { type: 'UPDATE_LIGHT'; id: LightId; patch: Partial<Light> }
  | { type: 'SET_ALL_LIGHTS'; patch: Partial<Light> }
  | { type: 'UPDATE_DOOR'; id: DoorId; patch: Partial<Door> }
  | { [K in SwitchableSmartDeviceId]: { type: 'UPDATE_SMART_DEVICE'; id: K; patch: Partial<SmartDevices[K]> } }[SwitchableSmartDeviceId]
  | { type: 'ACTIVATE_SCENE'; scene: SceneId }
  /** Sistemi kurmak tüm kapıları da kilitler. */
  | { type: 'SET_SECURITY_ARMED'; armed: boolean }
  /** Acil durum: alarmı listeye ekler ve sistemi kurar (kapılar kilitlenmez, tahliye engellenmesin). */
  | { type: 'TRIGGER_EMERGENCY'; alert: SecurityAlert };

const patchAll = <K extends string, T>(items: Record<K, T>, patch: Partial<T>): Record<K, T> =>
  Object.fromEntries(Object.entries(items).map(([id, item]) => [id, { ...(item as T), ...patch }])) as Record<K, T>;

const setArmed = (state: HomeState, armed: boolean): HomeState => ({
  ...state,
  security: { ...state.security, isArmed: armed },
  doors: armed ? patchAll(state.doors, { isLocked: true }) : state.doors
});

const applyScene = (state: HomeState, scene: SceneId): HomeState => {
  const scenes = Object.fromEntries(
    Object.entries(state.scenes).map(([id, s]) => [id, { ...s, active: id === scene }])
  ) as HomeState['scenes'];
  const base = { ...state, scenes };
  const sd = state.smartDevices;

  switch (scene) {
    case 'movie':
      return {
        ...base,
        lights: patchAll(state.lights, { isOn: true, brightness: 20 }),
        smartDevices: { ...sd, smartTV: { ...sd.smartTV, isOn: true } }
      };
    case 'sleep':
      return setArmed({ ...base, lights: patchAll(state.lights, { isOn: false }) }, true);
    case 'party':
      return {
        ...base,
        lights: patchAll(state.lights, { isOn: true, brightness: 100 }),
        smartDevices: { ...sd, musicSystem: { ...sd.musicSystem, isOn: true, volume: 80 } }
      };
    case 'away':
      return setArmed({
        ...base,
        lights: patchAll(state.lights, { isOn: false }),
        thermostat: { ...state.thermostat, isOn: false }
      }, true);
    case 'work':
    case 'study':
      return {
        ...base,
        lights: { ...state.lights, livingRoom: { ...state.lights.livingRoom, isOn: true, brightness: 80 } },
        smartDevices: {
          ...sd,
          coffee: { ...sd.coffee, isOn: true },
          musicSystem: { ...sd.musicSystem, isOn: false }
        }
      };
  }
};

export const homeReducer = (state: HomeState, action: HomeAction): HomeState => {
  switch (action.type) {
    case 'UPDATE_DEVICE':
      return { ...state, [action.category]: { ...state[action.category], ...action.patch } };
    case 'UPDATE_LIGHT':
      return { ...state, lights: { ...state.lights, [action.id]: { ...state.lights[action.id], ...action.patch } } };
    case 'SET_ALL_LIGHTS':
      return { ...state, lights: patchAll(state.lights, action.patch) };
    case 'UPDATE_DOOR':
      return { ...state, doors: { ...state.doors, [action.id]: { ...state.doors[action.id], ...action.patch } } };
    case 'UPDATE_SMART_DEVICE':
      return {
        ...state,
        smartDevices: { ...state.smartDevices, [action.id]: { ...state.smartDevices[action.id], ...action.patch } }
      };
    case 'ACTIVATE_SCENE':
      return applyScene(state, action.scene);
    case 'SET_SECURITY_ARMED':
      return setArmed(state, action.armed);
    case 'TRIGGER_EMERGENCY':
      return {
        ...state,
        security: { ...state.security, isArmed: true, alerts: [action.alert, ...state.security.alerts] }
      };
  }
};
