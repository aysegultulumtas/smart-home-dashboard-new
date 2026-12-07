/** Renkler CSS değişkenlerinden gelir (src/index.css); koyu tema <html class="dark"> ile değişir. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        card: token('card'),
        muted: token('muted'),
        'muted-foreground': token('muted-foreground'),
        border: token('border'),
        primary: token('primary'),
        'primary-foreground': token('primary-foreground'),
        success: token('success'),
        warning: token('warning'),
        danger: token('danger'),
        chart: token('chart')
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
