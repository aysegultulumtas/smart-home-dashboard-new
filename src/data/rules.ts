import type { Rule } from '../types';

export const DEFAULT_RULES: Rule[] = [
  {
    id: 'energy-saver',
    name: 'Enerji tasarrufu',
    category: 'enerji',
    enabled: true,
    trigger: { kind: 'threshold', metric: 'power', op: '>', value: 5 },
    conditions: [],
    conditionMode: 'all',
    actions: [
      { kind: 'device', device: 'waterHeater', on: false },
      { kind: 'device', device: 'smartTV', on: false },
      { kind: 'device', device: 'musicSystem', on: false },
      { kind: 'device', device: 'coffee', on: false },
      { kind: 'powerMode', mode: 'eco' }
    ],
    lastFired: null
  },
  {
    id: 'night-security',
    name: 'Gece güvenliği',
    category: 'güvenlik',
    enabled: true,
    trigger: { kind: 'time', at: '23:00' },
    conditions: [],
    conditionMode: 'all',
    actions: [{ kind: 'arm', armed: true }],
    lastFired: null
  },
  {
    id: 'morning-disarm',
    name: 'Sabah güvenliği kapat',
    category: 'güvenlik',
    enabled: true,
    trigger: { kind: 'time', at: '07:00' },
    conditions: [{ kind: 'armed', armed: true }],
    conditionMode: 'all',
    actions: [{ kind: 'arm', armed: false }],
    lastFired: null
  },
  {
    id: 'comfort-temp',
    name: 'Konfor sıcaklığı',
    category: 'iklim',
    enabled: true,
    trigger: { kind: 'threshold', metric: 'insideTemp', op: '<', value: 18 },
    conditions: [],
    conditionMode: 'all',
    actions: [{ kind: 'setTemp', device: 'thermostat', value: 22 }],
    lastFired: null
  },
  {
    id: 'morning-routine',
    name: 'Sabah rutini',
    category: 'rutin',
    enabled: false,
    trigger: { kind: 'time', at: '07:00' },
    conditions: [{ kind: 'weekdays' }],
    conditionMode: 'all',
    actions: [
      { kind: 'device', device: 'coffee', on: true },
      { kind: 'device', device: 'light:kitchen', on: true }
    ],
    lastFired: null
  },
  {
    id: 'air-quality',
    name: 'Hava kalitesi kontrolü',
    category: 'sağlık',
    enabled: true,
    trigger: { kind: 'threshold', metric: 'aqi', op: '>', value: 100 },
    conditions: [],
    conditionMode: 'all',
    actions: [{ kind: 'device', device: 'airPurifier', on: true }],
    lastFired: null
  },
  {
    id: 'motion-lighting',
    name: 'Hareket aydınlatması',
    category: 'konfor',
    enabled: true,
    trigger: { kind: 'event', event: 'motion' },
    conditions: [{ kind: 'timeRange', from: '18:00', to: '07:00' }],
    conditionMode: 'all',
    actions: [{ kind: 'eventRoomLight', on: true }],
    lastFired: null
  }
];
