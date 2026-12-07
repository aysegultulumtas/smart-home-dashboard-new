import { SMART_DEVICE_LABELS } from '../simulation/power';
import type {
  Comparison,
  DeviceKey,
  LightId,
  Metric,
  PowerModeName,
  Rule,
  RuleAction,
  RuleCategory,
  RuleCondition,
  RuleTrigger,
  SceneId,
  SensorEvent,
  SwitchableSmartDeviceId
} from '../types';

export const METRIC_LABELS: Record<Metric, { label: string; unit: string }> = {
  power: { label: 'Toplam tüketim', unit: 'kW' },
  insideTemp: { label: 'İç sıcaklık', unit: '°C' },
  outsideTemp: { label: 'Dış sıcaklık', unit: '°C' },
  humidity: { label: 'Nem', unit: '%' },
  aqi: { label: 'Hava kalitesi indeksi', unit: 'AQI' },
  battery: { label: 'Süpürge bataryası', unit: '%' }
};

export const COMPARISON_LABELS: Record<Comparison, string> = { '>': 'üstüne çıkınca', '<': 'altına düşünce' };

export const LIGHT_LABELS: Record<LightId, string> = {
  livingRoom: 'Oturma odası ışığı',
  kitchen: 'Mutfak ışığı',
  bedroom: 'Yatak odası ışığı',
  bathroom: 'Banyo ışığı'
};

export const DEVICE_LABELS: Record<DeviceKey, string> = {
  allLights: 'Tüm ışıklar',
  'light:livingRoom': LIGHT_LABELS.livingRoom,
  'light:kitchen': LIGHT_LABELS.kitchen,
  'light:bedroom': LIGHT_LABELS.bedroom,
  'light:bathroom': LIGHT_LABELS.bathroom,
  thermostat: 'Termostat',
  airConditioner: 'Klima',
  robotVacuum: 'Robot süpürge',
  ...(SMART_DEVICE_LABELS as Record<SwitchableSmartDeviceId, string>)
};

export const SCENE_LABELS: Record<SceneId, string> = {
  movie: 'Film',
  sleep: 'Uyku',
  party: 'Parti',
  away: 'Evden çıkış',
  work: 'Çalışma',
  study: 'Odak'
};

export const POWER_MODE_LABELS: Record<PowerModeName, string> = {
  normal: 'Normal',
  eco: 'Eko',
  performance: 'Performans'
};

export const EVENT_LABELS: Record<SensorEvent['kind'], string> = {
  motion: 'Hareket algılandığında',
  door: 'Bir kapı açıldığında'
};

export const CATEGORY_LABELS: Record<RuleCategory, string> = {
  enerji: 'Enerji',
  güvenlik: 'Güvenlik',
  iklim: 'İklim',
  rutin: 'Rutin',
  sağlık: 'Sağlık',
  konfor: 'Konfor'
};

const ROOM_LABELS: Record<LightId, string> = {
  livingRoom: 'oturma odası',
  kitchen: 'mutfak',
  bedroom: 'yatak odası',
  bathroom: 'banyo'
};

export const describeTrigger = (t: RuleTrigger): string => {
  switch (t.kind) {
    case 'time':
      return `Saat ${t.at} olduğunda`;
    case 'event':
      return EVENT_LABELS[t.event];
    case 'threshold': {
      const m = METRIC_LABELS[t.metric];
      return `${m.label} ${t.value} ${m.unit} ${COMPARISON_LABELS[t.op]}`;
    }
  }
};

export const describeCondition = (c: RuleCondition): string => {
  switch (c.kind) {
    case 'metric': {
      const m = METRIC_LABELS[c.metric];
      return `${m.label} ${c.op} ${c.value} ${m.unit}`;
    }
    case 'timeRange':
      return `saat ${c.from}–${c.to} arası`;
    case 'weekdays':
      return 'hafta içi';
    case 'armed':
      return c.armed ? 'güvenlik kuruluysa' : 'güvenlik kapalıysa';
  }
};

export const describeAction = (a: RuleAction, event?: SensorEvent): string => {
  switch (a.kind) {
    case 'device':
      return `${DEVICE_LABELS[a.device]} ${a.on ? 'aç' : 'kapat'}`;
    case 'setTemp':
      return `${DEVICE_LABELS[a.device]} ${a.value} °C`;
    case 'scene':
      return `${SCENE_LABELS[a.scene]} sahnesi`;
    case 'arm':
      return a.armed ? 'güvenliği kur' : 'güvenliği kapat';
    case 'powerMode':
      return `${POWER_MODE_LABELS[a.mode]} güç modu`;
    case 'eventRoomLight':
      return event?.kind === 'motion'
        ? `${ROOM_LABELS[event.room]} ışığını ${a.on ? 'aç' : 'kapat'}`
        : `olayın olduğu odanın ışığını ${a.on ? 'aç' : 'kapat'}`;
  }
};

export const describeConditions = (rule: Rule): string =>
  rule.conditions.map(describeCondition).join(rule.conditionMode === 'all' ? ' ve ' : ' veya ');
