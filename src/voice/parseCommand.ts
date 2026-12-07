import type { HomeAction } from '../state/homeReducer';
import type { LightId, PowerModeName } from '../types';

const ROOMS: [LightId, string[]][] = [
  ['livingRoom', ['salon', 'oturma']],
  ['kitchen', ['mutfa']],
  ['bedroom', ['yatak']],
  ['bathroom', ['banyo']]
];

const POWER_MODES: [PowerModeName, string[]][] = [
  ['eco', ['enerji tasarruf', 'eko mod', 'eco mod']],
  ['normal', ['normal mod']],
  ['performance', ['performans mod']]
];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Türkçe sesli komutu cihaz aksiyonlarına çevirir. Saf fonksiyondur: durumu okumaz,
 * bu yüzden React state'inin eski kopyasına (stale closure) takılmaz ve kolayca test edilir.
 * Anlaşılamayan komut için boş dizi döner.
 */
export const parseCommand = (transcript: string): HomeAction[] => {
  const text = transcript.toLocaleLowerCase('tr-TR').replace(/[.,!?]/g, ' ');
  const words = text.split(/\s+/).filter(Boolean);
  // Türkçe ekleri tolere etmek için kelime başı eşleşmesi: "ışığını" -> "ışı", "mutfaktaki" -> "mutfa"
  const has = (...stems: string[]) => words.some((w) => stems.some((s) => w.startsWith(s)));
  const numberMatch = text.match(/\d+/);
  const value = numberMatch ? Number(numberMatch[0]) : null;
  const turnOn = has('aç', 'başlat', 'çalıştır');
  const turnOff = has('kapat', 'durdur', 'söndür');
  const power = turnOff ? false : turnOn ? true : null;

  const actions: HomeAction[] = [];

  if (has('ışı', 'lamba') && power !== null) {
    const room = ROOMS.find(([, stems]) => has(...stems));
    actions.push(
      room
        ? { type: 'UPDATE_LIGHT', id: room[0], patch: { isOn: power } }
        : { type: 'SET_ALL_LIGHTS', patch: { isOn: power } }
    );
  }

  if (has('klima', 'iklim')) {
    if (value !== null) {
      actions.push({
        type: 'UPDATE_DEVICE',
        category: 'airConditioner',
        patch: { isOn: true, temperature: clamp(value, 16, 30) }
      });
    } else if (power !== null) {
      actions.push({ type: 'UPDATE_DEVICE', category: 'airConditioner', patch: { isOn: power } });
    }
  }

  if (has('termostat', 'kalorifer')) {
    if (value !== null) {
      actions.push({
        type: 'UPDATE_DEVICE',
        category: 'thermostat',
        patch: { isOn: true, temperature: clamp(value, 10, 30) }
      });
    } else if (power !== null) {
      actions.push({ type: 'UPDATE_DEVICE', category: 'thermostat', patch: { isOn: power } });
    }
  }

  if (has('robot', 'süpürge', 'temizli')) {
    if (has('şarj', 'istasyon')) {
      actions.push({
        type: 'UPDATE_DEVICE',
        category: 'robotVacuum',
        patch: { isOn: false, status: 'charging', isCharging: true }
      });
    } else if (power !== null) {
      actions.push({
        type: 'UPDATE_DEVICE',
        category: 'robotVacuum',
        patch: power ? { isOn: true, status: 'cleaning', isCharging: false } : { isOn: false, status: 'idle' }
      });
    }
  }

  const mode = POWER_MODES.find(([, phrases]) => phrases.some((p) => text.includes(p)));
  if (mode) {
    actions.push({ type: 'UPDATE_DEVICE', category: 'powerMode', patch: { mode: mode[0] } });
  }

  return actions;
};
