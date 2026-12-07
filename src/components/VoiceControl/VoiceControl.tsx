import { Mic, MicOff } from 'lucide-react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { cx } from '../ui';

const VoiceControl = () => {
  const { isListening, lastCommand, isSupported, startListening, stopListening } = useSmartHome();

  // Tarayıcı Web Speech API'yi desteklemiyorsa gösterme
  if (!isSupported) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {lastCommand && (
        <div
          className="max-w-xs rounded-md border border-border bg-card px-3 py-2 text-xs shadow-sm"
          aria-live="polite"
        >
          <span className="text-muted-foreground">Son komut: </span>
          {lastCommand}
        </div>
      )}
      <button
        type="button"
        onClick={isListening ? stopListening : startListening}
        aria-label={isListening ? 'Dinlemeyi durdur' : 'Sesli komut ver'}
        title={isListening ? 'Dinlemeyi durdur' : 'Sesli komut ver (Türkçe)'}
        className={cx(
          'flex h-11 w-11 items-center justify-center rounded-full border shadow-md transition-colors',
          isListening ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted'
        )}
      >
        {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
      </button>
    </div>
  );
};

export default VoiceControl;
