import { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { LightId, SwitchableSmartDeviceId } from '../../types';

type RoomDevice = { name: string; isOn: boolean } & (
  | { type: 'light'; id: LightId }
  | { type: 'thermostat'; id: 'thermostat' }
  | { type: 'airConditioner'; id: 'airConditioner' }
  | { type: 'smartDevice'; id: SwitchableSmartDeviceId }
);

interface RoomConfig {
  id: string;
  name: string;
  icon: string;
  devices: RoomDevice[];
}

const DevicesPanel = () => {
  const { devices, dispatch } = useSmartHome();
  
  // Odalara göre gruplandırma ve açılır/kapanır (accordion) state'leri
  const [openRooms, setOpenRooms] = useState<Record<string, boolean>>({
    livingRoom: true,
    kitchen: false,
    bedroom: false,
    bathroom: false
  });

  const toggleRoom = (roomId: string) => {
    setOpenRooms(prev => ({ ...prev, [roomId]: !prev[roomId] }));
  };

  // Oda tanımları ve içindeki cihazlar
  const roomsConfig: RoomConfig[] = [
    {
      id: 'livingRoom',
      name: 'Oturma Odası',
      icon: '🛋️',
      devices: [
        { type: 'light', id: 'livingRoom', name: 'Oda Işığı', isOn: devices.lights.livingRoom.isOn },
        { type: 'thermostat', id: 'thermostat', name: 'Termostat', isOn: devices.thermostat.isOn },
        { type: 'smartDevice', id: 'smartTV', name: 'Akıllı TV', isOn: devices.smartDevices.smartTV.isOn },
        { type: 'smartDevice', id: 'musicSystem', name: 'Müzik Sistemi', isOn: devices.smartDevices.musicSystem.isOn }
      ]
    },
    {
      id: 'kitchen',
      name: 'Mutfak',
      icon: '🍳',
      devices: [
        { type: 'light', id: 'kitchen', name: 'Mutfak Işığı', isOn: devices.lights.kitchen.isOn },
        { type: 'airConditioner', id: 'airConditioner', name: 'Klima', isOn: devices.airConditioner.isOn },
        { type: 'smartDevice', id: 'coffee', name: 'Kahve Makinesi', isOn: devices.smartDevices.coffee.isOn },
        { type: 'smartDevice', id: 'dishwasher', name: 'Bulaşık Makinesi', isOn: devices.smartDevices.dishwasher.isOn }
      ]
    },
    {
      id: 'bedroom',
      name: 'Yatak Odası',
      icon: '🛏️',
      devices: [
        { type: 'light', id: 'bedroom', name: 'Yatak Odası Işığı', isOn: devices.lights.bedroom.isOn },
        { type: 'smartDevice', id: 'airPurifier', name: 'Hava Temizleyici', isOn: devices.smartDevices.airPurifier.isOn }
      ]
    },
    {
      id: 'bathroom',
      name: 'Banyo ve Diğer',
      icon: '🚿',
      devices: [
        { type: 'light', id: 'bathroom', name: 'Banyo Işığı', isOn: devices.lights.bathroom.isOn },
        { type: 'smartDevice', id: 'washingMachine', name: 'Çamaşır Makinesi', isOn: devices.smartDevices.washingMachine.isOn }
      ]
    }
  ];

  const handleToggle = (device: RoomDevice) => {
    const patch = { isOn: !device.isOn };
    if (device.type === 'light') {
      dispatch({ type: 'UPDATE_LIGHT', id: device.id, patch });
    } else if (device.type === 'smartDevice') {
      dispatch({ type: 'UPDATE_SMART_DEVICE', id: device.id, patch });
    } else {
      dispatch({ type: 'UPDATE_DEVICE', category: device.type, patch });
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn p-4 md:p-6">
      
      {/* Üst Bilgi Barı */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-700/30">
        <div>
          <h3 className="text-xl font-extrabold text-fg">Oda ve Bölge Kontrolü</h3>
          <p className="text-xs text-gray-400 mt-0.5">Cihazları odalarına göre açılır çekmecelerle yönetin</p>
        </div>
        
      </div>

      {/* Odalar (Akordiyon Çekmeceler) */}
      <div className="space-y-3">
        {roomsConfig.map(room => {
          const isOpen = openRooms[room.id];
          const activeCount = room.devices.filter(d => d.isOn).length;

          return (
            <div key={room.id} className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800/80 overflow-hidden transition-all shadow-md">
              
              {/* Çekmece Başlığı (Tıklayınca Açılır/Kapanır) */}
              <button
                onClick={() => toggleRoom(room.id)}
                className="w-full flex items-center justify-between p-4 bg-gray-800/40 hover:bg-gray-800/70 transition-colors text-left"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-xl shadow-inner">
                    {room.icon}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-fg tracking-tight">{room.name}</h4>
                    <span className="text-[11px] text-gray-400 font-medium">{activeCount} / {room.devices.length} Cihaz Aktif</span>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${activeCount > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-gray-800 text-gray-400'}`}>
                    {activeCount > 0 ? 'Aktif' : 'Kapalı'}
                  </span>
                  
                  {/* Aşağı/Yukarı Ok İkonu */}
                  <svg 
                    className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              {}
              {isOpen && (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-gray-900/30 border-t border-gray-800/50">
                  {room.devices.map(device => {
                    const isActive = device.isOn;
                    return (
                      <div 
                        key={device.id}
                        className={`p-3.5 rounded-xl border flex items-center justify-between transition-all ${
                          isActive 
                            ? 'bg-gradient-to-r from-blue-900/20 to-purple-900/10 border-blue-500/40 shadow-sm' 
                            : 'bg-gray-800/30 border-gray-700/40 opacity-75'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${isActive ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-800 text-gray-400'}`}>
                            {device.type === 'light' ? '💡' : device.type === 'thermostat' ? '🌡️' : device.type === 'airConditioner' ? '❄️' : '🔌'}
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-fg">{device.name}</h5>
                            <span className="text-[10px] text-gray-400">{isActive ? 'Çalışıyor' : 'Beklemede'}</span>
                          </div>
                        </div>

                        {/* Toggle Switch */}
                        <button
                          onClick={() => handleToggle(device)}
                          className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors ${isActive ? 'bg-blue-600' : 'bg-gray-700'}`}
                        >
                          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-5' : 'translate-x-1'}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
};

export default DevicesPanel;