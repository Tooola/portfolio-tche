/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#071426',
        obsidian: '#05080F',
        navy: '#102B50',
        electric: '#2563EB',
        cyanaccent: '#38BDF8',
        offwhite: '#F8FAFC',
        slateclear: '#CBD5E1',
        slatesec: '#94A3B8',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(5, 8, 15, 0.18)',
        card: '0 12px 40px -16px rgba(5, 8, 15, 0.45)',
        glow: '0 0 0 1px rgba(56, 189, 248, 0.18), 0 16px 48px -20px rgba(37, 99, 235, 0.45)',
      },
      backgroundImage: {
        'hero-radial-dark':
          'radial-gradient(ellipse 75% 55% at 65% 20%, rgba(37, 99, 235, 0.18), rgba(7, 20, 38, 0.45) 50%, transparent 80%)',
        'hero-radial-light':
          'radial-gradient(ellipse 70% 50% at 70% 15%, rgba(37, 99, 235, 0.08), rgba(56, 189, 248, 0.05) 45%, transparent 80%)',
        'accent-gradient': 'linear-gradient(135deg, #2563EB 0%, #38BDF8 100%)',
      },
    },
  },
  plugins: [],
};
