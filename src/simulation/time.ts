export const MINUTE_MS = 60_000;

const pad = (n: number) => String(n).padStart(2, '0');

/** Gece yarısından itibaren geçen dakika (yerel saat). */
export const minuteOfDay = (time: number): number => {
  const d = new Date(time);
  return d.getHours() * 60 + d.getMinutes();
};

/** "HH:MM" -> gece yarısından itibaren dakika */
export const parseClock = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const formatClock = (time: number): string => {
  const d = new Date(time);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** Yerel tarih anahtarı: YYYY-MM-DD */
export const dateKey = (time: number): string => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const isWeekday = (time: number): boolean => {
  const day = new Date(time).getDay();
  return day >= 1 && day <= 5;
};

/** [from, to) aralığında mı? Gece yarısını aşan aralıkları (ör. 18:00–07:00) destekler. */
export const inClockRange = (time: number, from: string, to: string): boolean => {
  const now = minuteOfDay(time);
  const start = parseClock(from);
  const end = parseClock(to);
  return start <= end ? now >= start && now < end : now >= start || now < end;
};
