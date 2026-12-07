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
}

export interface Weather {
  /** °C, simülasyon tarafından güncellenir (tam sayıya yuvarlanmaz). */
  inside: number;
  outside: number;
  humidity: number;
  /** Hava kalitesi indeksi: düşük = temiz. */
  aqi: number;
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
  musicSystem: {
    isOn: boolean;
    volume: number;
    currentSong: string;
    playlist: string;
    bass: number;
    treble: number;
    balance: number;
  };
  waterHeater: { isOn: boolean; temperature: number; schedule: string; energyMode: 'eco' | 'normal' };
  curtains: { livingRoom: Curtain; bedroom: Curtain };
  smartTV: {
    isOn: boolean;
    channel: number;
    volume: number;
    currentApp: string;
    screenSaver: boolean;
    brightness: number;
  };
  dishwasher: { isOn: boolean; program: string; timeRemaining: number; isLoaded: boolean; cycleCount: number };
  washingMachine: {
    isOn: boolean;
    program: string;
    timeRemaining: number;
    isLoaded: boolean;
    temperature: number;
    spinSpeed: number;
  };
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
  sim: SimClock;
  energy: EnergyStats;
  rules: Rule[];
  log: LogEntry[];
}

// ---------- Simülasyon ----------

/** Gerçek zamanda saniye başına ilerleyen simüle dakika sayısı. */
export type SimSpeed = 1 | 10 | 60;

export interface SimClock {
  /** Simüle zaman (epoch ms, yerel saat dilimi). */
  time: number;
  speed: SimSpeed;
  running: boolean;
  /** Önceki dakikanın metrik değerleri; eşik tetikleyicilerinin "geçiş" anını yakalamak için. */
  lastMetrics: Record<Metric, number> | null;
}

export interface EnergySample {
  time: number;
  kw: number;
}

export interface DailyEnergy {
  /** Yerel tarih, YYYY-MM-DD */
  date: string;
  kwh: number;
}

export interface EnergyStats {
  todayKwh: number;
  /** İçinde bulunulan 15 dakikalık dilimde tüketilen enerji. */
  bucketKwh: number;
  /** Dilimde geçen dakika; simülasyon dilim ortasında başlarsa ilk ortalama doğru kalsın diye. */
  bucketMinutes: number;
  /** Eko mod sayesinde harcanmayan enerji (bugüne kadar toplam). */
  ecoSavedKwh: number;
  /** Son 24 saat, 15 dakikalık örnekler. */
  samples: EnergySample[];
  /** Tamamlanmış günler, en fazla 30. */
  days: DailyEnergy[];
}

export type SensorEvent = { kind: 'motion'; room: LightId } | { kind: 'door'; door: DoorId };

export interface LogEntry {
  id: number;
  time: number;
  kind: 'rule' | 'security' | 'device';
  message: string;
}

// ---------- Kurallar ----------

export type Metric = 'power' | 'insideTemp' | 'outsideTemp' | 'humidity' | 'aqi' | 'battery';
export type Comparison = '>' | '<';

/** Kural aksiyonlarında ve formda kullanılan, açılıp kapatılabilen cihaz anahtarları. */
export type DeviceKey =
  'allLights' | `light:${LightId}` | 'thermostat' | 'airConditioner' | 'robotVacuum' | SwitchableSmartDeviceId;

export type RuleTrigger =
  | { kind: 'time'; at: string }
  | { kind: 'event'; event: SensorEvent['kind'] }
  | { kind: 'threshold'; metric: Metric; op: Comparison; value: number };

export type RuleCondition =
  | { kind: 'metric'; metric: Metric; op: Comparison; value: number }
  | { kind: 'timeRange'; from: string; to: string }
  | { kind: 'weekdays' }
  | { kind: 'armed'; armed: boolean };

export type RuleAction =
  | { kind: 'device'; device: DeviceKey; on: boolean }
  | { kind: 'setTemp'; device: 'thermostat' | 'airConditioner'; value: number }
  | { kind: 'scene'; scene: SceneId }
  | { kind: 'arm'; armed: boolean }
  | { kind: 'powerMode'; mode: PowerModeName }
  /** Tetikleyen hareket olayının gerçekleştiği odanın ışığı. */
  | { kind: 'eventRoomLight'; on: boolean };

export type RuleCategory = 'enerji' | 'güvenlik' | 'iklim' | 'rutin' | 'sağlık' | 'konfor';

export interface Rule {
  id: string;
  name: string;
  category: RuleCategory;
  enabled: boolean;
  trigger: RuleTrigger;
  conditions: RuleCondition[];
  /** all = VE, any = VEYA */
  conditionMode: 'all' | 'any';
  actions: RuleAction[];
  lastFired: number | null;
}

/** Kimliksiz, tek nesne olarak tutulan cihaz kategorileri. */
export type SingleDeviceCategory = 'thermostat' | 'robotVacuum' | 'airConditioner' | 'security' | 'powerMode';
