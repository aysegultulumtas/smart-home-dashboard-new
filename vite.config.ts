/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Göreli yollar: uygulama hem kök dizinde hem GitHub Pages alt yolunda (/smart-home-dashboard-new/) çalışır
  base: './',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    css: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/setupTests.ts'],
      reporter: ['text-summary', 'text', 'html'],
      // Çekirdek mantık (simülasyon, kurallar, durum, ses ayrıştırma) için daha sıkı alt sınır
      thresholds: {
        lines: 80,
        'src/{simulation,rules,state,voice}/**': { lines: 88, functions: 95, branches: 75 }
      }
    }
  }
});
