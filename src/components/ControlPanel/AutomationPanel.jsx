import React, { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';


const AutomationPanel = ({ theme }) => {
  const { devices, updateDeviceState } = useSmartHome();
  const [activeTab, setActiveTab] = useState('rules');

  // Örnek Otomasyon Kuralları (Gerçekçi ve Şık Veriler)
  const [rules, setRules] = useState([
    { id: 1, name: 'Enerji Tasarrufu', category: 'enerji', status: true, desc: 'Tüketim 5kW üzerine çıktığında gereksiz cihazları otomatik kapat' },
    { id: 2, name: 'Gece Güvenliği', category: 'güvenlik', status: true, desc: "23:00'da güvenlik sistemini otomatik aktif et" },
    { id: 3, name: 'Konfor Sıcaklığı', category: 'iklim', status: true, desc: "Sıcaklık 18°C altına düştüğünde termostatı 22°C yap" },
    { id: 4, name: 'Sabah Rutini', category: 'rutin', status: false, desc: "07:00'da kahve makinesi ve mutfak ışığını aç (Hafta içi)" },
    { id: 5, name: 'Hava Kalitesi Kontrolü', category: 'sağlık', status: true, desc: 'Hava kalitesi kötüleştiğinde hava temizleyiciyi otomatik aç' },
    { id: 6, name: 'Hareket Aydınlatması', category: 'konfor', status: true, desc: 'Hareket algılandığında ilgili odanın ışığını otomatik aç' }
  ]);

  const toggleRule = (id) => {
    setRules(prev => prev.map(rule => rule.id === id ? { ...rule, status: !rule.status } : rule));
  };

  return (
    <div className={`automation-panel ${theme} p-6 space-y-6`}>
      
      {/* Üst Bilgi ve İstatistik Barı */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-gray-700/30 gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Otomasyon ve Akıllı Kurallar
          </h2>
          <p className="text-sm opacity-70 mt-1">Evinizin akıllı senaryolarını ve tetikleyicilerini yönetin</p>
        </div>
        
        {/* Sekme Butonları */}
        <div className="flex bg-gray-800/50 p-1.5 rounded-2xl border border-gray-700/50">
          <button 
            onClick={() => setActiveTab('rules')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'rules' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            ⚡ Kurallar ({rules.filter(r => r.status).length} Aktif)
          </button>
          <button 
            onClick={() => setActiveTab('scenes')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'scenes' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            🎬 Senaryolar
          </button>
        </div>
      </div>

      {/* Kurallar Listesi (Bento Grid Tasarımı) */}
      {activeTab === 'rules' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rules.map(rule => (
            <div 
              key={rule.id} 
              className={`p-5 rounded-3xl backdrop-blur-md border transition-all duration-300 flex flex-col justify-between ${
                rule.status 
                  ? 'bg-gradient-to-br from-blue-900/10 to-purple-900/10 border-blue-500/30 shadow-lg shadow-blue-500/5' 
                  : 'bg-gray-900/40 border-gray-800 opacity-70 hover:opacity-100'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    rule.category === 'enerji' ? 'bg-amber-500/20 text-amber-400' :
                    rule.category === 'güvenlik' ? 'bg-rose-500/20 text-rose-400' :
                    rule.category === 'iklim' ? 'bg-blue-500/20 text-blue-400' :
                    rule.category === 'sağlık' ? 'bg-emerald-500/20 text-emerald-400' :
                    'bg-purple-500/20 text-purple-400'
                  }`}>
                    {rule.category}
                  </span>

                  {/* Modern Toggle Switch */}
                  <button
                    onClick={() => toggleRule(rule.id)}
                    className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${rule.status ? 'bg-emerald-500' : 'bg-gray-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${rule.status ? 'translate-x-7' : 'translate-x-1'}`} />
                  </button>
                </div>

                <h3 className="text-base font-bold text-white mb-2">{rule.name}</h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">{rule.desc}</p>
              </div>

              <div className="pt-3 border-t border-gray-800/60 flex justify-between items-center text-[11px] font-semibold">
                <span className="text-gray-500">Durum:</span>
                <span className={rule.status ? 'text-emerald-400' : 'text-gray-400'}>
                  {rule.status ? '● Aktif ve Dinleniyor' : '○ Pasif'}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Senaryolar Sekmesi */
        <div className="bg-gray-900/40 backdrop-blur-md rounded-3xl p-8 border border-gray-800 text-center">
          <span className="text-5xl mb-3 block">🎬</span>
          <h3 className="text-lg font-bold text-white mb-1">Özel Senaryo Yöneticisi</h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto mb-6">Buradan kendi özel tetikleyicilerinizi oluşturabilir, birden fazla cihazı tek komutla çalıştırabilirsiniz.</p>
          <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-xs rounded-xl shadow-lg hover:scale-105 transition-all">
            + Yeni Senaryo Ekle
          </button>
        </div>
      )}

    </div>
  );
};

export default AutomationPanel;