import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import App from '../App';

/** Web Speech API'nin testte kontrol edilebilen sahtesi. */
class FakeRecognition {
  static last: FakeRecognition | null = null;
  lang = '';
  continuous = true;
  interimResults = true;
  started = false;
  onresult: ((event: { results: { transcript: string }[][] }) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  constructor() {
    FakeRecognition.last = this;
  }
  start() {
    this.started = true;
  }
  stop() {
    this.started = false;
    this.onend?.();
  }
  abort() {
    this.started = false;
  }
  say(transcript: string) {
    this.onresult?.({ results: [[{ transcript }]] });
    this.onend?.();
  }
}

describe('sesli komut', () => {
  beforeEach(() => {
    (window as unknown as { SpeechRecognition: typeof FakeRecognition }).SpeechRecognition = FakeRecognition;
  });
  afterEach(() => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  });

  test('Türkçe tanınan komut cihaz durumunu değiştirir', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Sesli komut ver' }));
    const recognition = FakeRecognition.last!;
    expect(recognition.lang).toBe('tr-TR');
    expect(recognition.started).toBe(true);
    expect(screen.getByRole('button', { name: 'Dinlemeyi durdur' })).toBeInTheDocument();

    act(() => recognition.say('Mutfak ışığını aç'));

    expect(screen.getByRole('button', { name: 'Mutfak ışığı' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Oturma odası ışığı' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Mutfak ışığını aç')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sesli komut ver' })).toBeInTheDocument();
  });

  test('ardışık komutlar güncel durum üzerinde çalışır (stale closure yok)', () => {
    render(<App />);
    const say = (text: string) => {
      fireEvent.click(screen.getByRole('button', { name: 'Sesli komut ver' }));
      act(() => FakeRecognition.last!.say(text));
    };
    say('tüm ışıkları aç');
    say('banyo ışığını kapat');
    const pressed = screen
      .getAllByRole('button', { pressed: true, name: / ışığı$/ })
      .map((b) => b.getAttribute('aria-label'));
    expect(pressed).toEqual(['Oturma odası ışığı', 'Mutfak ışığı', 'Yatak odası ışığı']);
  });

  test('tarayıcı desteklemiyorsa mikrofon butonu gösterilmez', () => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Sesli komut ver' })).not.toBeInTheDocument();
  });
});
