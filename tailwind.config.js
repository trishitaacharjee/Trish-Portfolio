/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        portfolio: {
          bg: 'var(--bg)',
          'bg-soft': 'var(--bg-soft)',
          surface: 'var(--surface)',
          'surface-2': 'var(--surface-2)',
          text: 'var(--text)',
          'text-dim': 'var(--text-dim)',
          line: 'var(--line)',
          pink: 'var(--pink)',
          'pink-strong': 'var(--pink-strong)',
          'pink-deep': 'var(--pink-deep)',
          lilac: 'var(--lilac)',
          gold: 'var(--gold)',
          'plum-header': '#24151F',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Times New Roman"', 'Times', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        rose: '0 20px 45px var(--shadow)',
        'rose-sm': '0 10px 25px var(--shadow)',
      },
    },
  },
  plugins: [],
};
