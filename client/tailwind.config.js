const v = (name) => `rgb(var(${name}) / <alpha-value>)`;
const scale = (prefix, steps) => Object.fromEntries(steps.map((s) => [s, v(`--${prefix}-${s}`)]));

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      /* Brand colours are CSS variables set by the theme engine (src/theme/themeEngine.js, Admin → Appearance).
         Defaults live in src/index.css. Channels are "R G B" so opacity modifiers like bg-royal-600/40 work. */
      colors: {
        navy: {
          50: 'rgb(var(--navy-50) / <alpha-value>)',
          100: 'rgb(var(--navy-100) / <alpha-value>)',
          600: 'rgb(var(--navy-600) / <alpha-value>)',
          700: 'rgb(var(--navy-700) / <alpha-value>)',
          800: 'rgb(var(--navy-800) / <alpha-value>)',
          900: 'rgb(var(--navy-900) / <alpha-value>)',
          950: 'rgb(var(--navy-950) / <alpha-value>)',
        },
        royal: {
          50: 'rgb(var(--royal-50) / <alpha-value>)',
          100: 'rgb(var(--royal-100) / <alpha-value>)',
          200: 'rgb(var(--royal-200) / <alpha-value>)',
          300: 'rgb(var(--royal-300) / <alpha-value>)',
          400: 'rgb(var(--royal-400) / <alpha-value>)',
          500: 'rgb(var(--royal-500) / <alpha-value>)',
          600: 'rgb(var(--royal-600) / <alpha-value>)',
          700: 'rgb(var(--royal-700) / <alpha-value>)',
          800: 'rgb(var(--royal-800) / <alpha-value>)',
          900: 'rgb(var(--royal-900) / <alpha-value>)',
        },
        /* Highlight colour on dark backgrounds (keeps the "cyan" name used across the code base). */
        cyan: {
          50: 'rgb(var(--cyan-50) / <alpha-value>)',
          100: 'rgb(var(--cyan-100) / <alpha-value>)',
          200: 'rgb(var(--cyan-200) / <alpha-value>)',
          300: 'rgb(var(--cyan-300) / <alpha-value>)',
          400: 'rgb(var(--cyan-400) / <alpha-value>)',
          500: 'rgb(var(--cyan-500) / <alpha-value>)',
          600: 'rgb(var(--cyan-600) / <alpha-value>)',
        },
        /* Fresh-produce accent: used sparingly for "in season" / live states. */
        leaf: {
          300: 'rgb(var(--leaf-300) / <alpha-value>)',
          400: 'rgb(var(--leaf-400) / <alpha-value>)',
          500: 'rgb(var(--leaf-500) / <alpha-value>)',
        },
        /* Neutral greys follow the theme's neutral tone (cool / neutral / warm / soft). */
        slate: scale('slate', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
        /* Site colour roles (Admin → Appearance → Site colours). */
        page: v('--c-page'),
        header: v('--c-header'),
        footer: {
          DEFAULT: v('--c-footer'),
          heading: v('--c-footer-heading'),
          text: v('--c-footer-text'),
          muted: v('--c-footer-muted'),
          accent: v('--c-footer-accent'),
        },
        btn: {
          DEFAULT: v('--c-btn'),
          hover: v('--c-btn-hover'),
          text: v('--c-btn-text'),
        },
      },
      /* The everyday utilities map onto colour roles, so the whole site follows the theme without new class names:
         bg-white = cards, bg-slate-50 = soft background, border-slate-200/100 = borders, text-navy-900 = headings,
         text-slate-700/600/500 = strong/body/secondary text, text-royal-600 = links, text-white = text on dark. */
      backgroundColor: {
        white: v('--c-card'),
        slate: { 50: v('--c-section') },
      },
      borderColor: {
        slate: { 100: v('--c-border-soft'), 200: v('--c-border') },
      },
      textColor: {
        white: v('--c-on-dark'),
        navy: { 900: v('--c-heading') },
        slate: { 500: v('--c-muted'), 600: v('--c-body'), 700: v('--c-strong') },
        royal: { 600: v('--c-link'), 700: v('--c-link-hover') },
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
        /* Codes, step numbers, HS / lot codes */
        mono: ['"JetBrains Mono"', 'ui-monospace', '"SFMono-Regular"', 'Consolas', 'monospace'],
      },
      /* Weights come from the theme: headings (extrabold) are adjustable in Admin → Appearance. */
      fontWeight: {
        semibold: 'var(--fw-semibold)',
        bold: 'var(--fw-bold)',
        extrabold: 'var(--fw-extrabold)',
      },
      /* Corner radii scale with the theme's corner style ("rounded", "soft", "sharp"). */
      borderRadius: {
        lg: 'calc(0.5rem * var(--radius-scale))',
        xl: 'calc(0.75rem * var(--radius-scale))',
        '2xl': 'calc(1rem * var(--radius-scale))',
        '3xl': 'calc(1.5rem * var(--radius-scale))',
      },
      letterSpacing: {
        tight: 'var(--tracking-tight)',
        tighter: 'var(--tracking-tighter)',
      },
      boxShadow: {
        soft: '0 12px 32px -12px rgb(var(--navy-900) / 0.12)',
        card: '0 4px 24px -4px rgb(var(--navy-900) / 0.06)',
        lift: '0 24px 48px -16px rgb(var(--navy-900) / 0.22)',
        pill: '0 10px 24px -6px rgb(var(--c-btn) / 0.4)',
        glow: '0 14px 36px -10px rgb(var(--cyan-400) / 0.55)',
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
        'slide-in-right': {
          from: { opacity: '0.6', transform: 'translateX(32px)' },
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
        'slide-in-right': 'slide-in-right 0.25s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
