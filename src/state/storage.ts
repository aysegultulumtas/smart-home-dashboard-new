import { INITIAL_STATE } from '../data/devices';
import type { HomeState, Theme } from '../types';

// Durum şekli değiştiğinde sürümü artır: eski kayıt yok sayılır, başlangıç verisi kullanılır.
const STATE_KEY = 'smart-home:state:v2';
const THEME_KEY = 'smart-home:theme';

export const loadState = (): HomeState => {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    return raw ? (JSON.parse(raw) as HomeState) : INITIAL_STATE;
  } catch {
    return INITIAL_STATE;
  }
};

export const saveState = (state: HomeState): void => {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Depolama dolu veya kapalıysa (ör. gizli sekme) uygulama kayıtsız çalışmaya devam eder.
  }
};

export const loadTheme = (): Theme => (localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark');

export const saveTheme = (theme: Theme): void => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // bkz. saveState
  }
};
