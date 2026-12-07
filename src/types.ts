export type Theme = 'dark' | 'light';

export type LightId = 'livingRoom' | 'kitchen' | 'bedroom' | 'bathroom';
export type DoorId = 'main' | 'backyard';
export type SceneId = 'movie' | 'sleep' | 'party' | 'away' | 'work' | 'study';
export type PowerModeName = 'normal' | 'eco' | 'performance';
export type EmergencyKind = 'fire' | 'medical' | 'police';

export interface Light {
  id: LightId;
  name: string;
  isOn: boolean;
  brightness: number;
  color: string;
  room: string;
}

export interface Thermostat {
  isOn: boolean;
  temperature: number;
  mode: 'heat' | 'cool';
  targetTemp: number;
  currentTemp: number;
}

export interface RobotVacuum {
  isOn: boolean;
  batteryLevel: number;
  dustLevel: number;
  status: 'idle' | 'cleaning' | 'charging';
  schedule: string;
  cleanedArea: number;
  totalArea: number;
  isCharging: boolean;
}

export interface Door {
  id: DoorId;
  name: string;
  isLocked: boolean;
  isOpen: boolean;
  lastAccess: string;
}

export interface AirConditioner {
  isOn: boolean;
  temperature: number;
  fanSpeed: number;
  mode: 'cool' | 'heat' | 'fan';
  timer: number;
  energySaving: boolean;
}

export interface SecurityAlert {
  id: number;
  type: 'motion' | 'door' | EmergencyKind;
  location: string;
  time: string;
  status: 'active' | 'resolved';
}

export interface Security {
  isArmed: boolean;
  motionDetected: boolean;
  cameras: number;
  alerts: SecurityAlert[];
  sensors: { motion: number; door: number; window: number; smoke: number };
  recordingMode: 'auto' | 'manual';
}

export interface PowerMode {
  mode: PowerModeName;
  savings: number;
  totalConsumption: number;
  dailyUsage: number;
  monthlyBill: number;
  carbonFootprint: number;
  peakHours: string;
  currentUsage: number;
  solarPanels: { isActive: boolean; production: number; efficiency: number };
}

export interface Weather {
  inside: number;
  outside: number;
  humidity: number;
  airQuality: string;
  forecast: string;
}

export interface Scene {
  name: string;
  active: boolean;
  description: string;
}

export interface Curtain {
  isOpen: boolean;
  position: number;
  isAuto: boolean;
  room: string;
}

export interface SmartDevices {
  musicSystem: { isOn: boolean; volume: number; currentSong: string; playlist: string; bass: number; treble: number; balance: number };
  waterHeater: { isOn: boolean; temperature: number; schedule: string; energyMode: 'eco' | 'normal' };
  curtains: { livingRoom: Curtain; bedroom: Curtain };
  smartTV: { isOn: boolean; channel: number; volume: number; currentApp: string; screenSaver: boolean; brightness: number };
  dishwasher: { isOn: boolean; program: string; timeRemaining: number; isLoaded: boolean; cycleCount: number };
  washingMachine: { isOn: boolean; program: string; timeRemaining: number; isLoaded: boolean; temperature: number; spinSpeed: number };
  smartMirror: { isOn: boolean; showWeather: boolean; showNews: boolean; showCalendar: boolean; brightness: number };
  airPurifier: { isOn: boolean; mode: 'auto' | 'manual'; filterLife: number; airQuality: string; fanSpeed: number };
  coffee: { isOn: boolean; cups: number; schedule: string; waterLevel: number; beansLevel: number };
}

/** Açılıp kapatılabilen (isOn alanı olan) akıllı cihazlar. */
export type SwitchableSmartDeviceId = Exclude<keyof SmartDevices, 'curtains'>;

export interface HomeState {
  lights: Record<LightId, Light>;
  thermostat: Thermostat;
  robotVacuum: RobotVacuum;
  doors: Record<DoorId, Door>;
  airConditioner: AirConditioner;
  security: Security;
  powerMode: PowerMode;
  weather: Weather;
  scenes: Record<SceneId, Scene>;
  smartDevices: SmartDevices;
}

/** Kimliksiz, tek nesne olarak tutulan cihaz kategorileri. */
export type SingleDeviceCategory = 'thermostat' | 'robotVacuum' | 'airConditioner' | 'security' | 'powerMode';
