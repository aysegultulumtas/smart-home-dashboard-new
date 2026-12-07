import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import App from './App';

describe('App', () => {
  test('başlığı ve sekmeleri gösterir', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Akıllı Ev Sistemi' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Güvenlik' })).toBeInTheDocument();
  });

  test('tema değişir ve kaydedilir', () => {
    const { container } = render(<App />);
    expect(container.firstElementChild).toHaveClass('dark');

    fireEvent.click(screen.getByRole('button', { name: /Açık Tema/ }));

    expect(container.firstElementChild).toHaveClass('light');
    expect(localStorage.getItem('smart-home:theme')).toBe('light');
  });

  test('cihaz durumu sayfa yenilense de korunur', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Kontrol Paneli' }));
    fireEvent.click(screen.getByRole('button', { name: /Tüm Işıkları Aç/ }));
    first.unmount();

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Kontrol Paneli' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ev Planı' }));
    expect(screen.getAllByText('💡 Işık Açık')).toHaveLength(4);
  });

  test('acil durum butonu olayı Son Olaylar listesine ekler', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Güvenlik' }));
    fireEvent.click(screen.getByRole('button', { name: /YANGIN/ }));
    expect(screen.getByText('Yangın alarmı')).toBeInTheDocument();
    expect(screen.getByText('Sistem Korumada')).toBeInTheDocument();
  });
});
