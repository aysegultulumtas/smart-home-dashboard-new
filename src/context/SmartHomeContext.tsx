import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import useVoiceControl from '../hooks/useVoiceControl';
import { rootReducer, type AppAction } from '../simulation/engine';
import { loadState, saveState } from '../state/storage';
import type { HomeState } from '../types';

interface SmartHomeContextValue {
  devices: HomeState;
  dispatch: Dispatch<AppAction>;
  isListening: boolean;
  lastCommand: string;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
}

const SmartHomeContext = createContext<SmartHomeContextValue | null>(null);

export const SmartHomeProvider = ({ children }: { children: ReactNode }) => {
  const [devices, dispatch] = useReducer(rootReducer, undefined, loadState);
  const { running, speed } = devices.sim;

  useEffect(() => {
    saveState(devices);
  }, [devices]);

  // Simülasyon saati: her gerçek saniyede `speed` kadar simüle dakika ilerler.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      dispatch({ type: 'TICK', minutes: speed, seed: Math.floor(Math.random() * 2 ** 32) });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, speed]);

  const voice = useVoiceControl(dispatch);

  return (
    <SmartHomeContext.Provider value={{ devices, dispatch, ...voice }}>
      {children}
    </SmartHomeContext.Provider>
  );
};

export const useSmartHome = (): SmartHomeContextValue => {
  const context = useContext(SmartHomeContext);
  if (!context) {
    throw new Error('useSmartHome hook must be used within a SmartHomeProvider');
  }
  return context;
};
