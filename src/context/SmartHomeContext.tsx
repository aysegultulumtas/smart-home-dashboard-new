import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import useVoiceControl from '../hooks/useVoiceControl';
import { homeReducer, type HomeAction } from '../state/homeReducer';
import { loadState, saveState } from '../state/storage';
import type { HomeState } from '../types';

interface SmartHomeContextValue {
  devices: HomeState;
  dispatch: Dispatch<HomeAction>;
  isListening: boolean;
  lastCommand: string;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
}

const SmartHomeContext = createContext<SmartHomeContextValue | null>(null);

export const SmartHomeProvider = ({ children }: { children: ReactNode }) => {
  const [devices, dispatch] = useReducer(homeReducer, undefined, loadState);

  useEffect(() => {
    saveState(devices);
  }, [devices]);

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
