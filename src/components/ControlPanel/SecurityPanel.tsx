import { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { EmergencyKind, SecurityAlert } from '../../types';

const ALERT_LABELS: Record<SecurityAlert['type'], { icon: string; label: string }> = {
  motion: { icon: '🚶', label: 'Hareket algılandı' },
  door: { icon: '🚪', label: 'Kapı açıldı' },
  fire: { icon: '🔥', label: 'Yangın alarmı' },
  medical: { icon: '🏥', label: 'Sağlık acil durumu' },
  police: { icon: '🚨', label: 'Polis / güvenlik çağrısı' }
};

const SecurityPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const [selectedCamera, setSelectedCamera] = useState(1);
  const { alerts } = devices.security;

  const cameras = [
    { id: 1, name: 'Ana Giriş', status: 'online', recording: true },
    { id: 2, name: 'Oturma Odası', status: 'online', recording: false },
    { id: 3, name: 'Arka Bahçe', status: 'online', recording: true },
    { id: 4, name: 'Garaj', status: 'offline', recording: false }
  ];

  // Sistemi kurmak kapıları da kilitler (bkz. homeReducer).
  const handleArmSystem = () => {
    dispatch({ type: 'SET_SECURITY_ARMED', armed: !devices.security.isArmed });
  };

  const handleEmergency = (kind: EmergencyKind) => {
    dispatch({
      type: 'TRIGGER_EMERGENCY',
      alert: {
        id: Date.now(),
        type: kind,
        location: 'Acil Durum Bildirimi',
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        status: 'active'
      }
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. Üst Kontrol Barı (Hero Section) */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-slate-700/50 shadow-2xl">
        <div className="flex items-center gap-6 mb-4 md:mb-0">
          <div className={`relative flex items-center justify-center w-20 h-20 rounded-full border-4 ${devices.security.isArmed ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/10'}`}>
            <span className="text-3xl">{devices.security.isArmed ? '🛡️' : '🔓'}</span>
            {devices.security.isArmed && <div className="absolute top-0 right-0 w-4 h-4 bg-emerald-400 rounded-full animate-ping"></div>}
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-fg">
              {devices.security.isArmed ? 'Sistem Korumada' : 'Sistem Beklemede'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {devices.security.isArmed ? 'Tüm sensörler ve kameralar aktif olarak izleniyor.' : 'Güvenlik protokolleri şu an devre dışı.'}
            </p>
          </div>
        </div>
        
        <button 
          onClick={handleArmSystem}
          className={`px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 ${
            devices.security.isArmed 
              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-600' 
              : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/25'
          }`}
        >
          {devices.security.isArmed ? 'Korumayı Devre Dışı Bırak' : 'Tüm Sistemi Aktifleştir'}
        </button>
      </div>

      {/* Bento Box Grid Mimarisi */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sol Kolon (Kameralar ve Sensörler) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Kameralar (Glassmorphism) */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-200">Canlı Kamera Akışı</h3>
              <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">4 Kamera</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cameras.map(camera => (
                <div 
                  key={camera.id} 
                  onClick={() => setSelectedCamera(camera.id)}
                  className={`relative h-40 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-2 ${selectedCamera === camera.id ? 'border-blue-500 shadow-lg shadow-blue-500/20 scale-[1.02]' : 'border-transparent'}`}
                >
                  {/* Sahte Kamera Görüntüsü Arka Planı */}
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center">
                    <span className="text-slate-700 text-5xl">📷</span>
                  </div>
                  
                  {/* Kamera Arayüz Katmanı (Overlay) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${camera.status === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-rose-500'}`}></div>
                        <span className="text-white text-xs font-medium drop-shadow-md">
                          {camera.status === 'online' ? 'Canlı' : 'Çevrimdışı'}
                        </span>
                      </div>
                      {camera.recording && (
                        <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded-md backdrop-blur-sm">
                          <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                          <span className="text-rose-500 text-[10px] font-bold tracking-wider">REC</span>
                        </div>
                      )}
                    </div>
                    <span className="text-white font-semibold drop-shadow-md">{camera.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sensör Durumları (Mini Bento Kartları) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: '🚶', name: 'Hareket', count: devices.security.sensors.motion },
              { icon: '🚪', name: 'Kapı', count: devices.security.sensors.door },
              { icon: '🪟', name: 'Pencere', count: devices.security.sensors.window },
              { icon: '💨', name: 'Duman', count: devices.security.sensors.smoke }
            ].map((sensor, idx) => (
              <div key={idx} className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-4 border border-slate-700/50 flex flex-col items-center justify-center text-center hover:bg-slate-800/60 transition-colors">
                <span className="text-3xl mb-2">{sensor.icon}</span>
                <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{sensor.name}</span>
                <span className="text-xl font-bold text-fg mt-1">{sensor.count} <span className="text-xs text-emerald-400">Aktif</span></span>
              </div>
            ))}
          </div>

        </div>

        {/* Sağ Kolon (Kapılar ve Acil Durum) */}
        <div className="space-y-6">
          
          {/* Akıllı Kilitler */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50">
            <h3 className="text-lg font-bold text-slate-200 mb-6">Erişim Kontrolü</h3>
            <div className="space-y-4">
              {Object.values(devices.doors).map(door => (
                <div key={door.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-inner ${door.isLocked ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {door.isLocked ? '🔒' : '🔓'}
                    </div>
                    <div>
                      <h4 className="text-fg font-semibold">{door.name}</h4>
                      <p className="text-slate-400 text-xs mt-0.5">Son erişim: {door.lastAccess}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => dispatch({ type: 'UPDATE_DOOR', id: door.id, patch: { isLocked: !door.isLocked } })}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none ${door.isLocked ? 'bg-emerald-500' : 'bg-rose-500'}`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${door.isLocked ? 'translate-x-8' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Acil Durum Panik Butonları */}
          <div className="bg-rose-500/10 dark:bg-rose-950/20 backdrop-blur-md rounded-3xl p-6 border border-rose-500/30 dark:border-rose-900/30">
            <h3 className="text-lg font-bold text-rose-400 mb-4 flex items-center gap-2">
              <span>⚠️</span> Acil Durum Protokolü
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => handleEmergency('fire')} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 transition-all active:scale-95">
                <span className="text-3xl">🔥</span>
                <span className="text-xs font-bold">YANGIN</span>
              </button>
              <button onClick={() => handleEmergency('medical')} className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 text-blue-400 transition-all active:scale-95">
                <span className="text-3xl">🏥</span>
                <span className="text-xs font-bold">SAĞLIK</span>
              </button>
              <button onClick={() => handleEmergency('police')} className="col-span-2 flex items-center justify-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold shadow-lg shadow-red-600/30 hover:shadow-red-600/50 transition-all active:scale-95">
                <span className="text-2xl">🚨</span> POLİS / GÜVENLİK
              </button>
            </div>
          </div>

          {/* Son Olaylar */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50">
            <h3 className="text-lg font-bold text-slate-200 mb-4">Son Olaylar</h3>
            {alerts.length === 0 ? (
              <p className="text-slate-400 text-sm">Kayıtlı olay yok.</p>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-y-auto">
                {alerts.map(alert => (
                  <li key={alert.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl">{ALERT_LABELS[alert.type].icon}</span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-200 truncate">{ALERT_LABELS[alert.type].label}</p>
                        <p className="text-xs text-slate-400">{alert.location} · {alert.time}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 text-[10px] font-bold px-2 py-1 rounded-full ${alert.status === 'active' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {alert.status === 'active' ? 'Aktif' : 'Çözüldü'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default SecurityPanel;