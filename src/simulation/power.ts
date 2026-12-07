import type { HomeState, PowerModeName, SwitchableSmartDeviceId } from '../types';

/** Buzdolabı, modem vb. her zaman açık olan yük. */
export const BASE_LOAD_W = 150;

/** Örnek konut elektrik tarifesi (TL/kWh, vergiler dahil). */
export const TARIFF_TL_PER_KWH = 3.2;

const MODE_FACTOR: Record<PowerModeName, number> = { eco: 0.85, normal: 1, performance: 1.1 };

const SMART_DEVICE_WATTS: Record<SwitchableSmartDeviceId, number> = {
  musicSystem: 50,
  waterHeater: 2000,
  smartTV: 120,
  dishwasher: 1200,
  washingMachine: 1000,
  smartMirror: 30,
  airPurifier: 50,
  coffee: 1000
};

export const SMART_DEVICE_LABELS: Record<SwitchableSmartDeviceId, string> = {
  musicSystem: 'Müzik sistemi',
  waterHeater: 'Termosifon',
  smartTV: 'Akıllı TV',
  dishwasher: 'Bulaşık makinesi',
  washingMachine: 'Çamaşır makinesi',
  smartMirror: 'Akıllı ayna',
  airPurifier: 'Hava temizleyici',
  coffee: 'Kahve makinesi'
};

/** Termostat ısıtıyor mu (açık ve oda sıcaklığı hedefin altında)? */
export const isHeating = (s: HomeState) => s.thermostat.isOn && s.weather.inside < s.thermostat.temperature;
/** Klima soğutuyor mu (açık ve oda sıcaklığı hedefin üstünde)? */
export const isCooling = (s: HomeState) => s.airConditioner.isOn && s.weather.inside > s.airConditioner.temperature;

export interface PowerItem {
  key: string;
  label: string;
  watts: number;
}

/** Eko/performans modu uygulanmamış, cihaz bazlı anlık çekiş (W). Yalnızca çekişi olan kalemler döner. */
export const powerBreakdown = (s: HomeState): PowerItem[] => {
  const lightsW = Object.values(s.lights).reduce((w, l) => w + (l.isOn ? (60 * l.brightness) / 100 : 0), 0);
  const vacuum = s.robotVacuum;
  const items: PowerItem[] = [
    { key: 'base', label: 'Sabit yük', watts: BASE_LOAD_W },
    { key: 'lights', label: 'Aydınlatma', watts: lightsW },
    { key: 'thermostat', label: 'Termostat', watts: s.thermostat.isOn ? (isHeating(s) ? 2000 : 30) : 0 },
    { key: 'airConditioner', label: 'Klima', watts: s.airConditioner.isOn ? (isCooling(s) ? 1500 : 40) : 0 },
    {
      key: 'robotVacuum',
      label: 'Robot süpürge',
      watts: vacuum.status === 'cleaning' ? 40 : vacuum.status === 'charging' ? 30 : 0
    },
    ...(Object.keys(SMART_DEVICE_WATTS) as SwitchableSmartDeviceId[]).map((id) => ({
      key: id,
      label: SMART_DEVICE_LABELS[id],
      watts: s.smartDevices[id].isOn ? SMART_DEVICE_WATTS[id] : 0
    }))
  ];
  return items.filter((i) => i.watts > 0);
};

/** Güç modu uygulanmış toplam anlık tüketim (kW). Sabit yük moddan etkilenmez. */
export const totalPowerKw = (s: HomeState): number => {
  const deviceW = powerBreakdown(s).reduce((w, i) => (i.key === 'base' ? w : w + i.watts), 0);
  return (BASE_LOAD_W + deviceW * MODE_FACTOR[s.powerMode.mode]) / 1000;
};

/** Güç modu uygulanmadan toplam (kW); eko mod tasarrufunu hesaplamak için. */
export const rawPowerKw = (s: HomeState): number =>
  powerBreakdown(s).reduce((w, i) => w + i.watts, 0) / 1000;
