import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import App from './App';

const openPage = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('App', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('marka ve bölüm gezinmesini gösterir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Akıllı Ev' })).toBeInTheDocument();
    openPage('Güvenlik');
    expect(screen.getByRole('heading', { level: 2, name: 'Güvenlik' })).toBeInTheDocument();
  });

  test('tema değişir ve kaydedilir', () => {
    render(<App />);
    expect(document.documentElement).toHaveClass('dark');

    fireEvent.click(screen.getAllByRole('button', { name: 'Açık tema' })[0]);

    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('smart-home:theme')).toBe('light');
  });

  test('cihaz durumu sayfa yenilense de korunur', () => {
    const first = render(<App />);
    openPage('Kontrol');
    fireEvent.click(screen.getByRole('button', { name: 'Tüm ışıkları aç' }));
    first.unmount();

    render(<App />);
    expect(screen.getAllByText(/Işık açık/)).toHaveLength(4);
  });

  test('simülasyon saati her saniye ilerler, duraklatılınca durur', () => {
    vi.useFakeTimers();
    render(<App />);
    const clock = () => screen.getByLabelText('Simülasyon saati').textContent;
    const start = clock();

    act(() => vi.advanceTimersByTime(1000));
    const afterTick = clock();
    expect(afterTick).not.toBe(start);

    fireEvent.click(screen.getByRole('button', { name: 'Simülasyonu duraklat' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(clock()).toBe(afterTick);
  });

  test('acil durum butonu olayı kaydeder ve sistemi kurar', () => {
    render(<App />);
    openPage('Güvenlik');
    fireEvent.click(screen.getByRole('button', { name: 'Yangın' }));
    expect(screen.getByText('Yangın alarmı')).toBeInTheDocument();
    expect(screen.getByText('Sistem kurulu')).toBeInTheDocument();
  });

  test('yeni kural formu doğrular ve kuralı listeye ekler', () => {
    render(<App />);
    openPage('Otomasyon');
    fireEvent.click(screen.getByRole('button', { name: 'Yeni kural' }));

    fireEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Kural adı gerekli.');

    fireEvent.change(screen.getByLabelText('Ad'), { target: { value: 'Akşam aydınlatması' } });
    fireEvent.change(screen.getByLabelText('Tetikleme saati'), { target: { value: '19:30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kaydet' }));

    expect(screen.getByRole('heading', { name: 'Akşam aydınlatması' })).toBeInTheDocument();
    expect(screen.getByText('Saat 19:30 olduğunda')).toBeInTheDocument();
  });

  test('enerji sayfası veri yokken boş durum gösterir', async () => {
    render(<App />);
    openPage('Enerji');
    expect(await screen.findByText(/Veri toplanıyor/)).toBeInTheDocument();
  });

  test('kat planında oda tıklama ve klavye ile ışık açılıp kapanır', () => {
    render(<App />);
    const kitchen = screen.getByRole('button', { name: 'Mutfak ışığı' });
    fireEvent.click(kitchen);
    expect(kitchen).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(kitchen, { key: 'Enter' });
    expect(kitchen).toHaveAttribute('aria-pressed', 'false');
  });

  test('cihazlar sayfasındaki anahtarlar cihazı açar', () => {
    render(<App />);
    openPage('Cihazlar');
    const tv = screen.getByRole('switch', { name: 'Oturma odası – Akıllı TV' });
    expect(tv).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(tv);
    expect(tv).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('1 / 4 cihaz açık')).toBeInTheDocument();
  });
});
