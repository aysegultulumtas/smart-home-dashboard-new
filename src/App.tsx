import { useEffect, useState, type ComponentType } from 'react';
import { SmartHomeProvider } from './context/SmartHomeContext';
import Dashboard from './components/Dashboard/Dashboard';
import ControlPanel from './components/ControlPanel/ControlPanel';
import EnergyPanel from './components/ControlPanel/EnergyPanel';
import SecurityPanel from './components/ControlPanel/SecurityPanel';
import AutomationPanel from './components/ControlPanel/AutomationPanel';
import DevicesPanel from './components/ControlPanel/DevicesPanel';
import BackgroundEffects from './components/UI/BackgroundEffects';
import VoiceControl from './components/VoiceControl/VoiceControl';
import { loadTheme, saveTheme } from './state/storage';
import type { Theme } from './types';

interface Tab {
  id: string;
  name: string;
  component: ComponentType;
}

const SmartHomeApp = () => {
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);
  
  const tabs: Tab[] = [
    { id: 'home', name: 'Ev Planı', component: Dashboard },
    { id: 'control', name: 'Kontrol Paneli', component: ControlPanel },
    { id: 'energy', name: 'Enerji Yönetimi', component: EnergyPanel },
    { id: 'security', name: 'Güvenlik', component: SecurityPanel },
    { id: 'automation', name: 'Otomasyon', component: AutomationPanel },
    { id: 'devices', name: 'Akıllı Cihazlar', component: DevicesPanel }
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || Dashboard;
  
  return (
    <SmartHomeProvider>
      {/* Kök div'e 'dark' veya 'light' sınıfı atanır. 'light' altında gray/slate renk skalası ters çevrilir (bkz. tailwind.config.js). */}
      <div className={`${theme} min-h-screen relative font-sans selection:bg-blue-500 selection:text-white`}>
        
        {/* Arka Plan Efektleri */}
        <BackgroundEffects theme={theme} />
        
        <div className="relative z-10 min-h-screen bg-slate-950 text-slate-100 transition-colors duration-300">
          
          {/* Header */}
          <header className="border-b border-slate-800/60 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                
                {/* Logo & Başlık */}
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <span className="text-xl">🏠</span>
                  </div>
                  <div>
                    <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent tracking-tight">
                      Akıllı Ev Sistemi
                    </h1>
                    <p className="text-xs text-slate-400 font-medium">Yeni Nesil Ev Otomasyonu</p>
                  </div>
                </div>
                
                {/* Sağ Kontroller (Durum & Tema Değiştirici) */}
                <div className="flex items-center space-x-4">
                  <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Sistem Aktif</span>
                  </div>
                  
                  <button 
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700/50 shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 flex items-center space-x-2"
                  >
                    <span>{theme === 'dark' ? '☀️ Açık Tema' : '🌙 Koyu Tema'}</span>
                  </button>
                </div>
                
              </div>
            </div>
          </header>
          
          {/* Navigasyon Sekmeleri */}
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
              {tabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center space-x-2 shadow-sm ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-blue-500/25 scale-[1.02]' 
                        : 'bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                    }`}
                  >
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </div>
          </nav>
          
          {/* Ana İçerik Alanı */}
          <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-slate-900/30 border border-slate-800/50 backdrop-blur-sm p-4 sm:p-6 shadow-xl">
              <ActiveComponent />
            </div>
          </main>
          
        </div>
        
        {/* Sesli Kontrol Modülü */}
        <VoiceControl theme={theme} />
      </div>
    </SmartHomeProvider>
  );
};

export default SmartHomeApp;