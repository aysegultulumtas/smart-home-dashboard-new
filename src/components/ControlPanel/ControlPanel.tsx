import { useSmartHome } from '../../context/SmartHomeContext';
import type { SceneId } from '../../types';

// Tailwind sınıfları derleme anında taranır; `bg-${renk}-500` gibi dinamik sınıflar üretilmez.
// Bu yüzden her renk için tam sınıf adları burada açıkça yazılı.
const ACTION_COLORS = {
  indigo: { card: 'hover:bg-indigo-500/10 hover:border-indigo-500/30', icon: 'bg-indigo-500/20 text-indigo-400', arrow: 'group-hover:bg-indigo-500' },
  amber: { card: 'hover:bg-amber-500/10 hover:border-amber-500/30', icon: 'bg-amber-500/20 text-amber-400', arrow: 'group-hover:bg-amber-500' },
  emerald: { card: 'hover:bg-emerald-500/10 hover:border-emerald-500/30', icon: 'bg-emerald-500/20 text-emerald-400', arrow: 'group-hover:bg-emerald-500' },
  rose: { card: 'hover:bg-rose-500/10 hover:border-rose-500/30', icon: 'bg-rose-500/20 text-rose-400', arrow: 'group-hover:bg-rose-500' },
  blue: { card: 'hover:bg-blue-500/10 hover:border-blue-500/30', icon: 'bg-blue-500/20 text-blue-400', arrow: 'group-hover:bg-blue-500' }
};

const ControlPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const { weather, scenes } = devices;

  // Hızlı Eylemler (Quick Actions) Mantığı
  const quickActions: { id: string; name: string; icon: string; color: keyof typeof ACTION_COLORS; action: () => void }[] = [
    {
      id: 'all-lights-off',
      name: 'Tüm Işıkları Kapat',
      icon: '🌙',
      color: 'indigo',
      action: () => dispatch({ type: 'SET_ALL_LIGHTS', patch: { isOn: false } })
    },
    {
      id: 'all-lights-on',
      name: 'Tüm Işıkları Aç',
      icon: '💡',
      color: 'amber',
      action: () => dispatch({ type: 'SET_ALL_LIGHTS', patch: { isOn: true } })
    },
    {
      id: 'security-toggle',
      name: devices.security.isArmed ? 'Güvenliği Kapat' : 'Güvenliği Aç',
      icon: devices.security.isArmed ? '🛡️' : '🔓',
      color: devices.security.isArmed ? 'emerald' : 'rose',
      action: () => dispatch({ type: 'SET_SECURITY_ARMED', armed: !devices.security.isArmed })
    },
    {
      id: 'vacuum-start',
      name: devices.robotVacuum.isOn ? 'Süpürgeyi Durdur' : 'Süpürgeyi Başlat',
      icon: '🤖',
      color: 'blue',
      action: () => dispatch({
        type: 'UPDATE_DEVICE',
        category: 'robotVacuum',
        patch: { isOn: !devices.robotVacuum.isOn, status: !devices.robotVacuum.isOn ? 'cleaning' : 'idle' }
      })
    }
  ];

  // Hava Kalitesi ve Konfor Hesaplama
  const getComfortLevel = () => {
    const { inside, humidity } = weather;
    if (inside >= 20 && inside <= 24 && humidity >= 40 && humidity <= 60) return { text: 'Mükemmel', icon: '😊', color: 'text-emerald-400' };
    if (inside >= 18 && inside <= 26 && humidity >= 30 && humidity <= 70) return { text: 'İyi', icon: '🙂', color: 'text-blue-400' };
    return { text: 'Ayar Gerekli', icon: '😐', color: 'text-amber-400' };
  };

  const comfort = getComfortLevel();

  // Senaryo İkon ve Renk Haritası
  const sceneConfig: Record<SceneId, { icon: string; gradient: string }> = {
    movie: { icon: '🍿', gradient: 'from-purple-600 to-indigo-600' },
    sleep: { icon: '😴', gradient: 'from-blue-800 to-indigo-900' },
    party: { icon: '🎉', gradient: 'from-rose-500 to-orange-500' },
    away: { icon: '🚗', gradient: 'from-emerald-600 to-teal-700' },
    work: { icon: '💻', gradient: 'from-amber-500 to-orange-600' },
    study: { icon: '📚', gradient: 'from-cyan-500 to-blue-600' }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Üst Kısım: Hava Durumu ve Ortam Özeti  */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Hava Durumu Ana Kartı */}
        <div className="md:col-span-2 bg-gradient-to-br from-blue-500/15 to-cyan-500/10 dark:from-blue-900/40 dark:to-cyan-900/20 backdrop-blur-xl rounded-3xl p-6 border border-blue-500/20 shadow-lg relative overflow-hidden flex justify-between items-center">
          <div className="absolute -right-10 -top-10 text-9xl opacity-10">
            {weather.forecast === 'Güneşli' ? '☀️' : weather.forecast === 'Yağmurlu' ? '🌧️' : '☁️'}
          </div>
          <div className="relative z-10">
            <h3 className="text-blue-600 dark:text-blue-400 font-bold tracking-wider text-sm mb-1">DIŞARI</h3>
            <div className="flex items-baseline gap-3">
              <span className="text-6xl font-extrabold text-fg">{weather.outside}°</span>
              <span className="text-xl text-blue-700 dark:text-blue-200 font-medium">{weather.forecast}</span>
            </div>
            <div className="flex gap-4 mt-4 text-sm font-semibold text-slate-300">
              <span className="bg-black/20 px-3 py-1 rounded-full">Nem: %{weather.humidity}</span>
              <span className="bg-black/20 px-3 py-1 rounded-full">Hava: {weather.airQuality}</span>
            </div>
          </div>
        </div>

        {/* Ev İçi Konfor Skoru */}
        <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 border border-slate-700/50 shadow-lg flex flex-col justify-center items-center text-center">
          <h3 className="text-slate-400 font-bold tracking-wider text-sm mb-4">EV İÇİ KONFOR</h3>
          <span className="text-5xl mb-2">{comfort.icon}</span>
          <span className={`text-xl font-extrabold ${comfort.color}`}>{comfort.text}</span>
          <span className="text-fg font-bold text-2xl mt-2">{weather.inside}°C</span>
          {weather.outside > weather.inside + 5 && (
            <span className="mt-3 text-xs font-bold bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg border border-blue-500/30">
              ❄️ Klima önerilir
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Sol Kolon: Akıllı Senaryolar (Scene Control) */}
        <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-fg flex items-center gap-2">
              <span>🎭</span> Akıllı Senaryolar
            </h3>
            <span className="text-xs font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-full">Tek Tıkla Otomasyon</span>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {(Object.keys(scenes) as SceneId[]).map(sceneId => {
              const scene = scenes[sceneId];
              const config = sceneConfig[sceneId];
              const isActive = scene.active;
              
              return (
                <button
                  key={sceneId}
                  onClick={() => dispatch({ type: 'ACTIVATE_SCENE', scene: sceneId })}
                  className={`relative flex flex-col items-start p-4 rounded-2xl transition-all duration-300 overflow-hidden group ${
                    isActive 
                      ? `bg-gradient-to-br ${config.gradient} shadow-lg scale-[1.02] border-transparent` 
                      : 'bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800'
                  }`}
                >
                  <div className={`absolute -right-4 -bottom-4 text-6xl opacity-10 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : ''}`}>
                    {config.icon}
                  </div>
                  <span className={`text-2xl mb-3 shadow-sm ${isActive ? 'drop-shadow-md' : 'opacity-70'}`}>
                    {config.icon}
                  </span>
                  <span className={`font-bold text-sm ${isActive ? 'text-white' : 'text-slate-200'}`}>
                    {scene.name}
                  </span>
                  <span className={`text-[10px] font-medium mt-1 text-left line-clamp-2 ${isActive ? 'text-white/80' : 'text-slate-400'}`}>
                    {scene.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sağ Kolon: Hızlı Eylemler (Quick Actions) */}
        <div className="bg-slate-900/40 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50">
          <h3 className="text-lg font-bold text-fg mb-6 flex items-center gap-2">
            <span>⚡</span> Hızlı Eylemler
          </h3>
          
          <div className="flex flex-col gap-3">
            {quickActions.map(action => (
              <button
                key={action.id}
                onClick={action.action}
                className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group hover:scale-[1.01] bg-slate-800/40 border-slate-700/50 ${ACTION_COLORS[action.color].card}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${ACTION_COLORS[action.color].icon} group-hover:scale-110 transition-transform`}>
                    {action.icon}
                  </div>
                  <span className="font-bold text-slate-200 group-hover:text-fg transition-colors">
                    {action.name}
                  </span>
                </div>
                <div className={`w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 ${ACTION_COLORS[action.color].arrow} group-hover:text-white transition-colors`}>
                  ➔
                </div>
              </button>
            ))}
          </div>

          {/* Mini İpucu Kutusu */}
          <div className="mt-6 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex gap-3 items-start">
            <span className="text-blue-400 text-lg">💡</span>
            <div>
              <h4 className="text-blue-400 font-bold text-xs mb-1">Biliyor muydunuz?</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Bu paneli sesli komutlarla da yönetebilirsiniz. Sağ alttaki mikrofon ikonuna tıklayıp <strong className="text-slate-300">"Tüm ışıkları kapat"</strong> demeniz yeterlidir.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ControlPanel;