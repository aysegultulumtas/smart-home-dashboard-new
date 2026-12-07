import { useCallback, useEffect, useRef, useState, type Dispatch } from 'react';
import type { HomeAction } from '../state/homeReducer';
import { parseCommand } from '../voice/parseCommand';

// Web Speech API, TypeScript'in DOM tiplerinde yer almadığı için kullandığımız kısmı burada tanımlıyoruz.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const getRecognitionCtor = (): SpeechRecognitionCtor | undefined => {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

const useVoiceControl = (dispatch: Dispatch<HomeAction>) => {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const isSupported = getRecognitionCtor() !== undefined;

  useEffect(() => {
    const Recognition = getRecognitionCtor();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'tr-TR';

    // Yalnızca sabit `dispatch` ve saf `parseCommand` kullanılır; güncel duruma ihtiyaç yoktur.
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setLastCommand(transcript);
      parseCommand(transcript).forEach((action) => dispatch(action));
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event) => {
      console.error('Ses tanıma hatası:', event.error);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    return () => {
      recognition.abort();
      recognitionRef.current = null;
    };
  }, [dispatch]);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      // Zaten dinliyorsa start() hata fırlatır; durum değişmez.
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, lastCommand, isSupported, startListening, stopListening };
};

export default useVoiceControl;
