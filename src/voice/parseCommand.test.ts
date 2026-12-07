import { describe, expect, test } from 'vitest';
import { parseCommand } from './parseCommand';

describe('parseCommand', () => {
  test.each([
    ['Mutfak ışığını aç', { type: 'UPDATE_LIGHT', id: 'kitchen', patch: { isOn: true } }],
    ['yatak odasının lambasını kapat', { type: 'UPDATE_LIGHT', id: 'bedroom', patch: { isOn: false } }],
    ['salondaki ışıkları kapatır mısın', { type: 'UPDATE_LIGHT', id: 'livingRoom', patch: { isOn: false } }],
    ['Tüm ışıkları kapat', { type: 'SET_ALL_LIGHTS', patch: { isOn: false } }],
    ['ışıkları aç', { type: 'SET_ALL_LIGHTS', patch: { isOn: true } }]
  ])('ışık: "%s"', (command, action) => {
    expect(parseCommand(command)).toEqual([action]);
  });

  test('klimayı istenen dereceye ayarlar ve açar', () => {
    expect(parseCommand('klimayı 22 dereceye ayarla')).toEqual([
      { type: 'UPDATE_DEVICE', category: 'airConditioner', patch: { isOn: true, temperature: 22 } }
    ]);
  });

  test('klima sıcaklığını güvenli aralıkta tutar', () => {
    expect(parseCommand('klimayı 5 derece yap')[0]).toMatchObject({ patch: { temperature: 16 } });
  });

  test('termostat derecesi', () => {
    expect(parseCommand('Termostatı 24 derece yap')).toEqual([
      { type: 'UPDATE_DEVICE', category: 'thermostat', patch: { isOn: true, temperature: 24 } }
    ]);
  });

  test('robot süpürgeyi başlatır, durdurur ve şarja gönderir', () => {
    expect(parseCommand('robot süpürgeyi başlat')[0]).toMatchObject({
      category: 'robotVacuum',
      patch: { isOn: true, status: 'cleaning' }
    });
    expect(parseCommand('süpürgeyi durdur')[0]).toMatchObject({ patch: { isOn: false, status: 'idle' } });
    expect(parseCommand('robotu şarj istasyonuna gönder')[0]).toMatchObject({ patch: { status: 'charging' } });
  });

  test('enerji modları', () => {
    expect(parseCommand('enerji tasarrufu moduna geç')).toEqual([
      { type: 'UPDATE_DEVICE', category: 'powerMode', patch: { mode: 'eco' } }
    ]);
    expect(parseCommand('performans modunu aç')[0]).toMatchObject({ patch: { mode: 'performance' } });
  });

  test('anlaşılamayan komut boş liste döner', () => {
    expect(parseCommand('bugün hava nasıl')).toEqual([]);
    expect(parseCommand('ışık')).toEqual([]);
  });
});
