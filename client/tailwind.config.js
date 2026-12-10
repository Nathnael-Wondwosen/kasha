/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F1F5F9',
          100: '#E2E8F0',
          600: '#1E3A5F',
          700: '#162A4D',
          800: '#0F1E38',
          900: '#0B162C',
          950: '#060D1A',
        },
        royal: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
        },
        /* Fresh-produce accent: used sparingly for "in season" / live states. */
        leaf: {
          300: '#BEF264',
          400: '#A3E635',
          500: '#84CC16',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 12px 32px -12px rgba(11, 22, 44, 0.12)',
        card: '0 4px 24px -4px rgba(11, 22, 44, 0.06)',
        lift: '0 24px 48px -16px rgba(11, 22, 44, 0.22)',
        pill: '0 10px 24px -6px rgba(37, 99, 235, 0.45)',
        glow: '0 14px 36px -10px rgba(56, 189, 248, 0.55)',
        glass: '0 30px 80px -20px rgba(0, 0, 0, 0.6)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(26px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'ken-burns': {
          from: { transform: 'scale(1.14)' },
          to: { transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        shimmer: {
          from: { backgroundPosition: '0% 50%' },
          to: { backgroundPosition: '200% 50%' },
        },
        'pulse-ring': {
          '0%': { boxShadow: '0 0 0 0 rgba(163, 230, 53, 0.6)' },
          '80%, 100%': { boxShadow: '0 0 0 10px rgba(163, 230, 53, 0)' },
        },
        'scroll-cue': {
          '0%': { transform: 'translateY(0)', opacity: '0' },
          '30%': { opacity: '1' },
          '100%': { transform: 'translateY(12px)', opacity: '0' },
        },
        'drawer-in': {
          from: { opacity: '0', transform: 'translateY(-8px) scale(0.98)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'ken-burns': 'ken-burns 18s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 1.5s infinite',
        marquee: 'marquee 40s linear infinite',
        shimmer: 'shimmer 6s linear infinite',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'scroll-cue': 'scroll-cue 1.8s ease-in-out infinite',
        'drawer-in': 'drawer-in 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
