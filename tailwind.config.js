import colors from 'tailwindcss/colors';
import plugin from 'tailwindcss/plugin';

// Açık tema: bileşenler koyu tema için gray/slate sınıflarıyla yazılır.
// .light altında bu iki nötr skala ters çevrilir (950 <-> 50, 900 <-> 100 ...),
// böylece her bileşene ayrı ayrı "light" sınıfı yazmak gerekmez.
const NEUTRALS = ['gray', 'slate'];
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ');

const neutralVars = (inverted) =>
  Object.fromEntries(
    NEUTRALS.flatMap((name) =>
      STEPS.map((step, i) => [
        `--${name}-${step}`,
        toRgb(colors[name][inverted ? STEPS[STEPS.length - 1 - i] : step])
      ])
    )
  );

const neutralScale = (name) =>
  Object.fromEntries(STEPS.map((step) => [step, `rgb(var(--${name}-${step}) / <alpha-value>)`]));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gray: neutralScale('gray'),
        slate: neutralScale('slate'),
        // Nötr yüzey üzerindeki ana metin rengi (koyu temada beyaz, açık temada koyu)
        fg: 'rgb(var(--fg) / <alpha-value>)',
        // Akıllı ev teması için özel renkler
        'smart': {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        'smart-purple': {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7c3aed',
          800: '#6b21a8',
          900: '#581c87',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-light': 'bounce 2s infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      },
      fontFamily: {
        'smart': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'smart': '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'smart-lg': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        'inner-lg': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      }
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': { ...neutralVars(false), '--fg': '255 255 255' },
        '.light': { ...neutralVars(true), '--fg': toRgb(colors.slate[900]) }
      });
    })
  ],
}