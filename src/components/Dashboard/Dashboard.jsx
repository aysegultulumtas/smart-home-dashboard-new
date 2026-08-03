import React, { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import './Dashboard.css';

const Dashboard = ({ theme }) => {
  const { devices, updateDeviceState } = useSmartHome();
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  const rooms = {
    livingRoom: { 
      id: 'livingRoom', 
      name: 'Oturma Odası', 
      x: 100, 
      y: 100, 
      width: 300, 
      height: 200, 
      lightId: 'livingRoom',
      devices: ['lights', 'thermostat', 'smartTV', 'musicSystem'] 
    },
    kitchen: { 
      id: 'kitchen', 
      name: 'Mutfak', 
      x: 400, 
      y: 100, 
      width: 300, 
      height: 200, 
      lightId: 'kitchen',
      devices: ['lights', 'airConditioner', 'dishwasher', 'coffee'] 
    },
    bedroom: { 
      id: 'bedroom', 
      name: 'Yatak Odası', 
      x: 100, 
      y: 300, 
      width: 300, 
      height: 200, 
      lightId: 'bedroom',
      devices: ['lights', 'curtains'] 
    },
    bathroom: { 
      id: 'bathroom', 
      name: 'Banyo', 
      x: 400, 
      y: 300, 
      width: 300, 
      height: 200, 
      lightId: 'bathroom',
      devices: ['lights'] 
    }
  };

  return (
    <div className={`dashboard ${theme}`}>
      <div className="dashboard-header">
        <div>
          <h2>Ev Planı ve Kontrol</h2>
          <p>Akıllı evinizin kat planı ve anlık oda durumları</p>
        </div>
      </div>

      {/* SVG Kat Planı */}
      <div className="floor-plan-container mb-8 overflow-x-auto">
        <svg viewBox="0 0 800 600" className="w-full h-auto min-w-[600px] border border-gray-700/30 rounded-2xl bg-gray-900/40 backdrop-blur-md">
          <defs>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Odalar */}
          {Object.values(rooms).map((room) => {
            const isSelected = selectedRoom === room.id;
            const isHovered = hoveredRoom === room.id;
            const lightIsOn = devices.lights[room.lightId]?.isOn;

            return (
              <g 
                key={room.id}
                onMouseEnter={() => setHoveredRoom(room.id)}
                onMouseLeave={() => setHoveredRoom(null)}
                onClick={() => setSelectedRoom(selectedRoom === room.id ? null : room.id)}
                style={{ cursor: 'pointer' }}
              >
                {/* Oda Arka Planı */}
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.width}
                  height={room.height}
                  rx="12"
                  className={`transition-all duration-300 ${
                    theme === 'dark' 
                      ? (isSelected ? 'fill-blue-900/40 stroke-blue-500' : isHovered ? 'fill-gray-800/60 stroke-gray-600' : 'fill-gray-900/60 stroke-gray-800')
                      : (isSelected ? 'fill-blue-100/80 stroke-blue-400' : isHovered ? 'fill-gray-100 stroke-gray-300' : 'fill-white/80 stroke-gray-200')
                  }`}
                  strokeWidth="2"
                />

                {/* Oda Başlığı */}
                <text
                  x={room.x + 20}
                  y={room.y + 35}
                  className={`text-sm font-bold ${theme === 'dark' ? 'fill-gray-200' : 'fill-gray-800'}`}
                >
                  {room.name}
                </text>

                {/* Işık Butonu / Göstergesi (Titremeyi Önleyen Hitbox Yapısıyla) */}
                <g 
                  onClick={(e) => {
                    e.stopPropagation();
                    updateDeviceState('lights', room.lightId, { isOn: !lightIsOn });
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Görünmeyen Geniş Hitbox (Titreşimi ve imleç kaymasını engeller) */}
                  <circle 
                    cx={room.x + room.width - 40} 
                    cy={room.y + 40} 
                    r="24" 
                    fill="transparent" 
                  />
                  {/* Dış Halka */}
                  <circle 
                    cx={room.x + room.width - 40} 
                    cy={room.y + 40} 
                    r="14" 
                    fill={lightIsOn ? "#F59E0B" : "#4B5563"} 
                    stroke={theme === 'dark' ? "#1F2937" : "#FFFFFF"}
                    strokeWidth="2.5"
                    filter={lightIsOn ? "url(#glow)" : "url(#shadow)"}
                  />
                  {/* İç Nokta */}
                  {lightIsOn && (
                    <circle 
                      cx={room.x + room.width - 40} 
                      cy={room.y + 40} 
                      r="6" 
                      fill="#FEF3C7" 
                    />
                  )}
                </g>

                {/* Oda Durum Özeti */}
                <text
                  x={room.x + 20}
                  y={room.y + room.height - 25}
                  className={`text-xs ${theme === 'dark' ? 'fill-gray-400' : 'fill-gray-500'}`}
                >
                  {lightIsOn ? '💡 Işık Açık' : '💡 Işık Kapalı'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Seçilen Oda Detayları veya Hızlı Kontroller */}
      <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200'}`}>
        <h3 className="text-lg font-bold mb-4">
          {selectedRoom ? `${rooms[selectedRoom].name} Detayları` : 'Genel Cihaz Durumları'}
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Robot Süpürge Kartı */}
          <div className="p-4 rounded-xl border border-gray-700/30 bg-gray-800/20 flex flex-col justify-between">
            <div>
              <span className="text-2xl">🤖</span>
              <h4 className="font-semibold mt-2">Robot Süpürge</h4>
              <p className="text-xs opacity-70 mt-1">
                Durum: {devices.robotVacuum?.isOn ? 'Temizlik Yapıyor' : 'Beklemede'}
              </p>
            </div>
            <button
              onClick={() => updateDeviceState('robotVacuum', null, { isOn: !devices.robotVacuum?.isOn })}
              className={`mt-4 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                devices.robotVacuum?.isOn ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'
              }`}
            >
              {devices.robotVacuum?.isOn ? 'Durdur' : 'Başlat'}
            </button>
          </div>

          {/* Termostat Kartı */}
          <div className="p-4 rounded-xl border border-gray-700/30 bg-gray-800/20 flex flex-col justify-between">
            <div>
              <span className="text-2xl">🌡️</span>
              <h4 className="font-semibold mt-2">Termostat</h4>
              <p className="text-xs opacity-70 mt-1">Sıcaklık: {devices.thermostat?.temperature || 22}°C</p>
            </div>
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => updateDeviceState('thermostat', null, { temperature: (devices.thermostat?.temperature || 22) - 1 })}
                className="flex-1 bg-gray-700 hover:bg-gray-600 py-1 rounded text-white font-bold"
              >
                -
              </button>
              <button
                onClick={() => updateDeviceState('thermostat', null, { temperature: (devices.thermostat?.temperature || 22) + 1 })}
                className="flex-1 bg-gray-700 hover:bg-gray-600 py-1 rounded text-white font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Güvenlik Kartı */}
          <div className="p-4 rounded-xl border border-gray-700/30 bg-gray-800/20 flex flex-col justify-between">
            <div>
              <span className="text-2xl">🔒</span>
              <h4 className="font-semibold mt-2">Güvenlik Sistemi</h4>
              <p className="text-xs opacity-70 mt-1">
                {devices.security?.isArmed ? 'Aktif (Korunuyor)' : 'Devre Dışı'}
              </p>
            </div>
            <button
              onClick={() => updateDeviceState('security', null, { isArmed: !devices.security?.isArmed })}
              className={`mt-4 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                devices.security?.isArmed ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
              }`}
            >
              {devices.security?.isArmed ? 'Güvenliği Kapat' : 'Güvenliği Aç'}
            </button>
          </div>

          {/* Müzik Sistemi Kartı */}
          <div className="p-4 rounded-xl border border-gray-700/30 bg-gray-800/20 flex flex-col justify-between">
            <div>
              <span className="text-2xl">🎵</span>
              <h4 className="font-semibold mt-2">Müzik Sistemi</h4>
              <p className="text-xs opacity-70 mt-1">Ses: {devices.smartDevices?.musicSystem?.volume || 40}%</p>
            </div>
            <button
              onClick={() => updateDeviceState('smartDevices', 'musicSystem', { isOn: !devices.smartDevices?.musicSystem?.isOn })}
              className={`mt-4 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                devices.smartDevices?.musicSystem?.isOn ? 'bg-purple-600 text-white' : 'bg-gray-700 text-white'
              }`}
            >
              {devices.smartDevices?.musicSystem?.isOn ? 'Kapat' : 'Müziği Aç'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;