import { useState, useEffect } from 'react';

const useVoiceControl = (devices, updateDeviceState, activateScene) => {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsSupported(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'tr-TR';
      
      recognitionInstance.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        setLastCommand(command);
        processVoiceCommand(command);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      recognitionInstance.onerror = (event) => {
        console.error('Ses tanıma hatası:', event.error);
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  const processVoiceCommand = (command) => {
    console.log('Ses komutu:', command);

    // ISI / İKLİM KONTROLLERİ
    if (command.includes('klima') || command.includes('iklim')) {
      if (command.includes('aç')) {
        updateDeviceState('airConditioner', null, { isOn: true });
        console.log('Klima açıldı');
      } else if (command.includes('kapat')) {
        updateDeviceState('airConditioner', null, { isOn: false });
        console.log('Klima kapatıldı');
      }
    }

    // ROBOT SÜPÜRGE KONTROLLERİ (Eksik olan kısım buradaydı)
    if (command.includes('robot') || command.includes('süpürge') || command.includes('temizlik')) {
      if (command.includes('aç') || command.includes('başlat') || command.includes('çalıştır')) {
        updateDeviceState('robotVacuum', null, { isOn: true, status: 'cleaning' });
        console.log('Robot süpürge başlatıldı');
      } else if (command.includes('kapat') || command.includes('durdur')) {
        updateDeviceState('robotVacuum', null, { isOn: false, status: 'idle' });
        console.log('Robot süpürge durduruldu');
      } else if (command.includes('şarj') || command.includes('istasyon')) {
        updateDeviceState('robotVacuum', null, { isOn: false, status: 'charging', isCharging: true });
        console.log('Robot süpürge şarj istasyonuna gönderildi');
      }
    }

    // IŞIK KONTROLLERİ
    if (command.includes('ışık') || command.includes('lamba')) {
      if (command.includes('tümünü kapat') || command.includes('bütün ışıkları kapat')) {
        Object.keys(devices.lights).forEach(lightId => {
          updateDeviceState('lights', lightId, { isOn: false });
        });
        console.log('Tüm ışıklar kapatıldı');
      } else if (command.includes('tümünü aç') || command.includes('bütün ışıkları aç')) {
        Object.keys(devices.lights).forEach(lightId => {
          updateDeviceState('lights', lightId, { isOn: true });
        });
        console.log('Tüm ışıklar açıldı');
      }
    }

    // ENERJİ MODLARI
    if (command.includes('enerji tasarrufu') || command.includes('eco mod')) {
      updateDeviceState('powerMode', null, { mode: 'eco' });
      console.log('Enerji tasarrufu modu aktif edildi');
    } else if (command.includes('normal mod')) {
      updateDeviceState('powerMode', null, { mode: 'normal' });
      console.log('Normal mod aktif edildi');
    } else if (command.includes('performans mod')) {
      updateDeviceState('powerMode', null, { mode: 'performance' });
      console.log('Performans modu aktif edildi');
    }
  };

  const startListening = () => {
    if (recognition && !isListening) {
      setIsListening(true);
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
      setIsListening(false);
    }
  };

  return {
    isListening,
    lastCommand,
    isSupported,
    startListening,
    stopListening
  };
};

export default useVoiceControl;