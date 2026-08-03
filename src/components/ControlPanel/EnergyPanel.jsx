import React, { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';

const EnergyPanel = ({ theme }) => {
  const { devices, updateDeviceState } = useSmartHome();
  const [selectedPeriod, setSelectedPeriod] = useState('day');

  const energyData = {
    current: 2.4,
    daily: 45.2,
    weekly: 315.8,
    monthly: 1247.5,
    peak: 4.8,
    low: 0.8,
    savings: 15.2
  };

  const periods = [
    { id: 'day', name: 'Günlük', data: energyData.daily },
    { id: 'week', name: 'Haftalık', data: energyData.weekly },
    { id: 'month', name: 'Aylık', data: energyData.monthly }
  ];

  const deviceConsumption = [
    { name: 'Klima', consumption: 3.2, percentage: 35, isOn: devices?.airConditioner?.isOn ?? true },
    { name: 'Termostat', consumption: 2.5, percentage: 27, isOn: devices?.thermostat?.isOn ?? true },
    { name: 'Aydınlatma', consumption: 1.8, percentage: 20, isOn: true },
    { name: 'Akıllı TV', consumption: 0.8, percentage: 9, isOn: devices?.smartDevices?.smartTV?.isOn ?? false },
  ];

  return (
    <div className={`p-6 rounded-2xl backdrop-blur-md border transition-all duration-300 ${
      theme === 'dark' ? 'bg-gray-900/80 border-gray-800 text-white' : 'bg-white/80 border-gray-200 text-gray-900'
    }`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 pb-4 border-b border-gray-700/30 gap-4">
        <div>
          <h2 className="text-2xl font-bold">Enerji Yönetimi</h2>
          <p className="text-sm opacity-70">Anlık tüketim ve detaylı enerji analitiği</p>
        </div>
        <div className="flex gap-2">
          {periods.map(period => (
            <button
              key={period.id}
              onClick={() => setSelectedPeriod(period.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                selectedPeriod === period.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                  : theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {period.name}
            </button>
          ))}
        </div>
      </div>

      {/* Özet Kartları (Bento Box) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700/50' : 'bg-gray-50 border-gray-200'}`}>
          <span className="text-sm opacity-70">Anlık Tüketim</span>
          <div className="text-3xl font-extrabold mt-2 text-blue-500">{energyData.current} kW</div>
          <div className="text-xs text-green-500 mt-1">● Normal seviyede</div>
        </div>

        <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700/50' : 'bg-gray-50 border-gray-200'}`}>
          <span className="text-sm opacity-70">Seçilen Dönem Toplamı</span>
          <div className="text-3xl font-extrabold mt-2 text-purple-500">
            {periods.find(p => p.id === selectedPeriod)?.data} kWh
          </div>
          <div className="text-xs opacity-70 mt-1">Önceki döneme göre %12 düşüş</div>
        </div>

        <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700/50' : 'bg-gray-50 border-gray-200'}`}>
          <span className="text-sm opacity-70">Tasarruf Oranı</span>
          <div className="text-3xl font-extrabold mt-2 text-green-500">%{energyData.savings}</div>
          <div className="text-xs text-green-500 mt-1">Eko mod aktifken kazanç</div>
        </div>
      </div>

      {/* Cihaz Bazlı Dağılım */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4">Cihaz Bazlı Tüketim Dağılımı</h3>
        <div className="space-y-4">
          {deviceConsumption.map((item, index) => (
            <div key={index} className={`p-4 rounded-xl border flex items-center justify-between ${theme === 'dark' ? 'bg-gray-800/30 border-gray-700/40' : 'bg-white border-gray-100 shadow-sm'}`}>
              <div className="flex items-center gap-4">
                <span className={`w-3 h-3 rounded-full ${item.isOn ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                <div>
                  <h4 className="font-medium">{item.name}</h4>
                  <span className="text-xs opacity-70">{item.consumption} kW ({item.percentage}%)</span>
                </div>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${item.isOn ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-400'}`}>
                {item.isOn ? 'Çalışıyor' : 'Kapalı'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Güç Modu Kontrolleri */}
      <div className="p-6 rounded-2xl border bg-gradient-to-r from-blue-900/20 to-purple-900/20 border-blue-500/20">
        <h3 className="text-lg font-semibold mb-3">Güç Yönetimi Modu</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {['normal', 'eco', 'performance'].map(mode => (
            <button
              key={mode}
              onClick={() => updateDeviceState('powerMode', null, { mode })}
              className={`p-4 rounded-xl border text-left transition-all ${
                devices?.powerMode?.mode === mode
                  ? 'border-blue-500 bg-blue-500/10 shadow-md'
                  : theme === 'dark' ? 'border-gray-700 bg-gray-800/50 hover:bg-gray-800' : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
            >
              <div className="font-semibold capitalize">
                {mode === 'normal' ? 'Normal' : mode === 'eco' ? 'Eko' : 'Performans'}
              </div>
              <div className="text-xs opacity-70 mt-1">
                {mode === 'normal' ? 'Dengeli tüketim' : mode === 'eco' ? 'Maksimum tasarruf' : 'Yüksek performans'}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EnergyPanel;