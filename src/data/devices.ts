import type { HomeState } from '../types';
import { DEFAULT_RULES } from './rules';

export const INITIAL_STATE: HomeState = {
  lights: {
    livingRoom: {
      id: 'livingRoom',
      name: 'Oturma Odası',
      isOn: false,
      brightness: 70,
      color: '#FFA500',
      room: 'living-room'
    },
    kitchen: { id: 'kitchen', name: 'Mutfak', isOn: false, brightness: 60, color: '#FFA500', room: 'kitchen' },
    bedroom: { id: 'bedroom', name: 'Yatak Odası', isOn: false, brightness: 50, color: '#FFA500', room: 'bedroom' },
    bathroom: { id: 'bathroom', name: 'Banyo', isOn: false, brightness: 80, color: '#FFA500', room: 'bathroom' }
  },
  thermostat: { isOn: false, temperature: 22, mode: 'heat', targetTemp: 22, currentTemp: 21 },
  robotVacuum: {
    isOn: false,
    batteryLevel: 85,
    dustLevel: 20,
    status: 'idle',
    schedule: 'Günlük 10:00',
    cleanedArea: 0,
    totalArea: 150,
    isCharging: false
  },
  doors: {
    main: { id: 'main', name: 'Ana Kapı', isLocked: true, isOpen: false, lastAccess: '2 saat önce' },
    backyard: { id: 'backyard', name: 'Arka Bahçe', isLocked: true, isOpen: false, lastAccess: '1 gün önce' }
  },
  airConditioner: { isOn: false, temperature: 24, fanSpeed: 2, mode: 'cool', timer: 0, energySaving: false },
  security: {
    isArmed: false,
    motionDetected: false,
    cameras: 4,
    alerts: [
      { id: 1, type: 'motion', location: 'Oturma Odası', time: '14:23', status: 'active' },
      { id: 2, type: 'door', location: 'Ana Kapı', time: '13:45', status: 'resolved' }
    ],
    sensors: { motion: 6, door: 4, window: 8, smoke: 3 },
    recordingMode: 'auto'
  },
  powerMode: { mode: 'normal' },
  weather: { inside: 22, outside: 18, humidity: 45, aqi: 40, airQuality: 'İyi', forecast: 'Güneşli' },
  scenes: {
    movie: { name: 'Film', active: false, description: 'Loş ışık ve optimal ses ayarları' },
    sleep: { name: 'Uyku', active: false, description: 'Tüm ışıklar kapalı, güvenlik aktif' },
    party: { name: 'Parti', active: false, description: 'Parlak ışıklar ve yüksek ses' },
    away: { name: 'Evden çıkış', active: false, description: 'Güvenlik modu ve enerji tasarrufu' },
    work: { name: 'Çalışma', active: false, description: 'Optimum aydınlatma ve sessizlik' },
    study: { name: 'Odak', active: false, description: 'Odaklanma için ideal ortam' }
  },
  smartDevices: {
    musicSystem: {
      isOn: false,
      volume: 50,
      currentSong: 'Müzik yok',
      playlist: 'Favoriler',
      bass: 50,
      treble: 50,
      balance: 0
    },
    waterHeater: { isOn: false, temperature: 60, schedule: '06:00-08:00, 19:00-21:00', energyMode: 'eco' },
    curtains: {
      livingRoom: { isOpen: true, position: 100, isAuto: true, room: 'living-room' },
      bedroom: { isOpen: true, position: 100, isAuto: false, room: 'bedroom' }
    },
    smartTV: { isOn: false, channel: 1, volume: 45, currentApp: 'Netflix', screenSaver: true, brightness: 75 },
    dishwasher: { isOn: false, program: 'Eco', timeRemaining: 0, isLoaded: false, cycleCount: 245 },
    washingMachine: {
      isOn: false,
      program: 'Cotton',
      timeRemaining: 0,
      isLoaded: false,
      temperature: 40,
      spinSpeed: 1200
    },
    smartMirror: { isOn: false, showWeather: true, showNews: true, showCalendar: true, brightness: 80 },
    airPurifier: { isOn: false, mode: 'auto', filterLife: 85, airQuality: 'Good', fanSpeed: 2 },
    coffee: { isOn: false, cups: 2, schedule: '07:00', waterLevel: 75, beansLevel: 60 }
  },
  sim: { time: Date.now(), speed: 10, running: true, lastMetrics: null },
  energy: { todayKwh: 0, bucketKwh: 0, bucketMinutes: 0, ecoSavedKwh: 0, samples: [], days: [] },
  rules: DEFAULT_RULES,
  log: []
};
