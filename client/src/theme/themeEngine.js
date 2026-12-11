import { BODY_FONTS, COLOR_TOKENS, DEFAULT_THEME, HEADING_FONTS, OPTIONS, fontStack } from './themeOptions.js';
import { ensureFonts } from './fontLoader.js';

/*
 * Turns a theme (Admin → Appearance) into CSS variables on <html>. Tailwind colours, fonts, weights,
 * letter-spacing and radii all read these variables (see tailwind.config.js and index.css).
 */

const HEX = /^#[0-9a-f]{6}$/i;
const CACHE_KEY = 'kasha_theme_v1';

/* ------------------------------ colour maths ------------------------------ */

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const channels = (rgb) => rgb.join(' ');
const rgbToHex = (rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const mixHex = (a, b, t) => rgbToHex(mix(hexToRgb(a), hexToRgb(b), t));

/** WCAG relative luminance and contrast ratio. */
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrastRatio(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

/** Generate a shade scale. `steps` maps shade → [towards, amount] where towards is white or black. */
function scale(hex, steps) {
  const base = hexToRgb(hex);
  return Object.fromEntries(
    Object.entries(steps).map(([shade, [towards, amount]]) => [shade, channels(mix(base, towards, amount))]),
  );
}

/* The original hand-tuned palettes, used verbatim when the default colours are selected. */
const EXACT = {
  primary: {
    '#2563EB': { 50: '#EFF6FF', 100: '#DBEAFE', 200: '#BFDBFE', 300: '#93C5FD', 400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB', 700: '#1D4ED8', 800: '#1E40AF', 900: '#1E3A8A' },
  },
  dark: {
    '#0B162C': { 50: '#F1F5F9', 100: '#E2E8F0', 600: '#1E3A5F', 700: '#162A4D', 800: '#0F1E38', 900: '#0B162C', 950: '#060D1A' },
  },
  accent: {
    '#67E8F9': { 50: '#ECFEFF', 100: '#CFFAFE', 200: '#A5F3FC', 300: '#67E8F9', 400: '#22D3EE', 500: '#06B6D4', 600: '#0891B2' },
  },
  fresh: { '#A3E635': { 300: '#BEF264', 400: '#A3E635', 500: '#84CC16' } },
};
const exact = (group, hex) => {
  const table = EXACT[group][hex.toUpperCase()];
  return table && Object.fromEntries(Object.entries(table).map(([k, v]) => [k, channels(hexToRgb(v))]));
};

const SCALES = {
  // Brand colour is the 600 shade (buttons, links).
  primary: { 50: [WHITE, 0.93], 100: [WHITE, 0.86], 200: [WHITE, 0.74], 300: [WHITE, 0.56], 400: [WHITE, 0.34], 500: [WHITE, 0.15], 600: [WHITE, 0], 700: [BLACK, 0.16], 800: [BLACK, 0.32], 900: [BLACK, 0.46] },
  // Dark surface colour is the 900 shade (hero, footer, dark sections).
  dark: { 50: [WHITE, 0.95], 100: [WHITE, 0.89], 600: [WHITE, 0.2], 700: [WHITE, 0.12], 800: [WHITE, 0.06], 900: [WHITE, 0], 950: [BLACK, 0.45] },
  // Highlight colour is the 300 shade (accent words and labels on dark backgrounds).
  accent: { 50: [WHITE, 0.85], 100: [WHITE, 0.7], 200: [WHITE, 0.4], 300: [WHITE, 0], 400: [BLACK, 0.12], 500: [BLACK, 0.25], 600: [BLACK, 0.4] },
  // "Fresh" accent is the 400 shade (in-season and live indicators).
  fresh: { 300: [WHITE, 0.3], 400: [WHITE, 0], 500: [BLACK, 0.18] },
};
const TAILWIND_NAME = { primary: 'royal', dark: 'navy', accent: 'cyan', fresh: 'leaf' };

/* Grey families (Tailwind's own values) for text, borders and soft backgrounds. Exposed as the `slate` colour. */
const NEUTRAL_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const NEUTRALS = {
  slate: ['#F8FAFC', '#F1F5F9', '#E2E8F0', '#CBD5E1', '#94A3B8', '#64748B', '#475569', '#334155', '#1E293B', '#0F172A', '#020617'],
  gray: ['#F9FAFB', '#F3F4F6', '#E5E7EB', '#D1D5DB', '#9CA3AF', '#6B7280', '#4B5563', '#374151', '#1F2937', '#111827', '#030712'],
  stone: ['#FAFAF9', '#F5F5F4', '#E7E5E4', '#D6D3D1', '#A8A29E', '#78716C', '#57534E', '#44403C', '#292524', '#1C1917', '#0C0A09'],
  zinc: ['#FAFAFA', '#F4F4F5', '#E4E4E7', '#D4D4D8', '#A1A1AA', '#71717A', '#52525B', '#3F3F46', '#27272A', '#18181B', '#09090B'],
};
const neutralShade = (name, step) => NEUTRALS[name][NEUTRAL_STEPS.indexOf(step)];

/** Of two candidate text colours, the one that reads best on `bg` (prefers the first when it passes AA). */
const readableOn = (bg, preferred, fallback) =>
  contrastRatio(preferred, bg) >= 4.5 || contrastRatio(preferred, bg) >= contrastRatio(fallback, bg) ? preferred : fallback;

/**
 * Resolve every colour role: the admin's override when set, otherwise a value derived from the brand colours
 * and neutral tone. Returns token → hex (plus a few derived helpers such as hover states).
 */
export function resolveColors(input) {
  const t = sanitizeTheme(input);
  const o = t.colors;
  const n = (step) => neutralShade(t.neutral, step);
  const shade = (group, step) => {
    const ex = EXACT[group][t[group]];
    if (ex) return ex[step];
    const [towards, amount] = SCALES[group][step];
    return rgbToHex(mix(hexToRgb(t[group]), towards, amount));
  };

  const c = {};
  c.page = o.page || '#FFFFFF';
  c.card = o.card || '#FFFFFF';
  c.section = o.section || n(50);
  c.border = o.border || n(200);
  c.header = o.header || c.page;
  c.footer = o.footer || shade('dark', 950);
  c.heading = o.heading || t.dark;
  c.body = o.body || n(600);
  c.muted = o.muted || n(500);
  c.link = o.link || t.primary;
  c.onDark = o.onDark || '#FFFFFF';
  c.button = o.button || t.primary;
  c.buttonText = o.buttonText || readableOn(c.button, '#FFFFFF', t.dark);
  c.button2 = o.button2 || c.card;
  c.button2Text = o.button2Text || c.heading;
  c.buttonDark = o.buttonDark || '#FFFFFF';
  c.buttonDarkText = o.buttonDarkText || readableOn(c.buttonDark, shade('dark', 950), '#FFFFFF');

  // Derived helpers (not directly editable).
  c.borderSoft = o.border ? mixHex(o.border, c.card, 0.45) : n(100);
  c.strong = o.body ? mixHex(o.body, c.heading, 0.35) : n(700);
  c.buttonHover = o.button ? mixHex(c.button, '#000000', 0.14) : shade('primary', 700);
  c.buttonDarkHover = mixHex(c.buttonDark, t.accent, 0.12);
  c.linkHover = o.link ? mixHex(c.link, '#000000', 0.16) : shade('primary', 700);
  const darkFooter = contrastRatio('#FFFFFF', c.footer) >= 4.5;
  c.footerHeading = darkFooter ? '#FFFFFF' : c.heading;
  c.footerAccent = darkFooter ? readableOn(c.footer, t.accent, '#FFFFFF') : c.link;
  c.footerCta = darkFooter ? c.buttonDark : c.button;
  c.footerCtaText = darkFooter ? c.buttonDarkText : c.buttonText;
  c.footerCtaHover = darkFooter ? c.buttonDarkHover : c.buttonHover;
  if (!darkFooter) {
    c.footerText = c.body;
    c.footerMuted = c.muted;
  } else if (o.footer) {
    c.footerText = mixHex('#FFFFFF', c.footer, 0.24);
    c.footerMuted = mixHex('#FFFFFF', c.footer, 0.46);
  } else {
    c.footerText = n(300);
    c.footerMuted = n(400);
  }
  return c;
}

/* Colour role → CSS variable read by Tailwind (tailwind.config.js) and the button classes (index.css). */
const COLOR_VARS = {
  page: '--c-page',
  card: '--c-card',
  section: '--c-section',
  border: '--c-border',
  borderSoft: '--c-border-soft',
  header: '--c-header',
  footer: '--c-footer',
  footerHeading: '--c-footer-heading',
  footerText: '--c-footer-text',
  footerMuted: '--c-footer-muted',
  footerAccent: '--c-footer-accent',
  footerCta: '--c-footer-cta',
  footerCtaText: '--c-footer-cta-text',
  footerCtaHover: '--c-footer-cta-hover',
  heading: '--c-heading',
  strong: '--c-strong',
  body: '--c-body',
  muted: '--c-muted',
  link: '--c-link',
  linkHover: '--c-link-hover',
  onDark: '--c-on-dark',
  button: '--c-btn',
  buttonHover: '--c-btn-hover',
  buttonText: '--c-btn-text',
  button2: '--c-btn2',
  button2Text: '--c-btn2-text',
  buttonDark: '--c-btn-dark',
  buttonDarkHover: '--c-btn-dark-hover',
  buttonDarkText: '--c-btn-dark-text',
};

/* --------------------------------- theme --------------------------------- */

const pick = (list, value, fallback) => (list.some((o) => o.value === value) ? value : fallback);

/** Drops anything not on the whitelist, so a cached or posted theme can never inject CSS. */
export function sanitizeTheme(input) {
  const t = input && typeof input === 'object' ? input : {};
  const color = (k) => (typeof t[k] === 'string' && HEX.test(t[k]) ? t[k].toUpperCase() : DEFAULT_THEME[k]);
  return {
    preset: typeof t.preset === 'string' ? t.preset.slice(0, 40) : DEFAULT_THEME.preset,
    primary: color('primary'),
    dark: color('dark'),
    accent: color('accent'),
    fresh: color('fresh'),
    headingFont: HEADING_FONTS.includes(t.headingFont) ? t.headingFont : DEFAULT_THEME.headingFont,
    bodyFont: BODY_FONTS.includes(t.bodyFont) ? t.bodyFont : DEFAULT_THEME.bodyFont,
    headingWeight: pick(OPTIONS.headingWeight, Number(t.headingWeight), DEFAULT_THEME.headingWeight),
    textSize: pick(OPTIONS.textSize, t.textSize, DEFAULT_THEME.textSize),
    headingTracking: pick(OPTIONS.headingTracking, t.headingTracking, DEFAULT_THEME.headingTracking),
    buttonShape: pick(OPTIONS.buttonShape, t.buttonShape, DEFAULT_THEME.buttonShape),
    cornerStyle: pick(OPTIONS.cornerStyle, t.cornerStyle, DEFAULT_THEME.cornerStyle),
    neutral: pick(OPTIONS.neutral, t.neutral, DEFAULT_THEME.neutral),
    heroStyle: pick(OPTIONS.heroStyle, t.heroStyle, DEFAULT_THEME.heroStyle),
    colors: Object.fromEntries(
      COLOR_TOKENS.filter((k) => typeof t.colors?.[k] === 'string' && HEX.test(t.colors[k])).map((k) => [k, t.colors[k].toUpperCase()]),
    ),
  };
}

/** Theme → { '--css-variable': value }. */
export function buildThemeVars(input) {
  const t = sanitizeTheme(input);
  const vars = {};
  for (const group of Object.keys(SCALES)) {
    const shades = exact(group, t[group]) || scale(t[group], SCALES[group]);
    for (const [shade, value] of Object.entries(shades)) vars[`--${TAILWIND_NAME[group]}-${shade}`] = value;
  }
  NEUTRAL_STEPS.forEach((step, i) => {
    vars[`--slate-${step}`] = channels(hexToRgb(NEUTRALS[t.neutral][i]));
  });
  for (const [role, hex] of Object.entries(resolveColors(t))) vars[COLOR_VARS[role]] = channels(hexToRgb(hex));
  const find = (key) => OPTIONS[key].find((o) => o.value === t[key]);
  const hw = t.headingWeight;
  Object.assign(vars, {
    '--font-sans': fontStack(t.bodyFont),
    '--font-display': fontStack(t.headingFont),
    '--fw-extrabold': String(hw),
    '--fw-bold': String(Math.min(600, hw)),
    '--fw-semibold': String(Math.min(560, hw)),
    '--tracking-tight': find('headingTracking').tight,
    '--tracking-tighter': find('headingTracking').tighter,
    '--btn-radius': find('buttonShape').css,
    '--radius-scale': find('cornerStyle').scale,
    '--root-size': find('textSize').css,
  });
  return vars;
}

/** Contrast checks shown in the Appearance editor. */
export function themeWarnings(input) {
  const t = sanitizeTheme(input);
  const c = resolveColors(t);
  const warnings = [];
  const check = (fg, bg, min, message) => {
    if (contrastRatio(fg, bg) < min) warnings.push(`${message} (contrast ${contrastRatio(fg, bg).toFixed(1)}:1, needs ${min}:1).`);
  };
  check(c.onDark, t.dark, 7, 'Text on the dark surface colour is hard to read');
  check(t.accent, t.dark, 4.5, 'The highlight colour does not stand out on the dark surface');
  check(c.heading, c.page, 4.5, 'Headings are hard to read on the page background');
  check(c.body, c.page, 4.5, 'Body text is hard to read on the page background');
  check(c.body, c.card, 4.5, 'Body text is hard to read on cards');
  check(c.muted, c.section, 4.5, 'Secondary text is hard to read on the soft background');
  check(c.link, c.page, 4.5, 'Links are hard to read on the page background');
  check(c.heading, c.header, 4.5, 'Menu links are hard to read on the header background');
  check(c.buttonText, c.button, 4.5, 'Main button text is hard to read');
  check(c.button2Text, c.button2, 4.5, 'Secondary button text is hard to read');
  check(c.buttonDarkText, c.buttonDark, 4.5, 'Text on the button over dark backgrounds is hard to read');
  return warnings;
}

let previewing = false;

/* The theme currently on the page, for components whose layout depends on it (see useAppliedTheme). */
let current = sanitizeTheme(null);
const listeners = new Set();
export const getAppliedTheme = () => current;
export function subscribeTheme(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Apply a theme to the page. `persist` caches it so the next visit paints in the right colours immediately. */
export function applyTheme(theme, { persist = false, force = false } = {}) {
  if (previewing && !force) return; // the admin live preview owns the theme inside its iframe
  const root = document.documentElement;
  const clean = sanitizeTheme(theme);
  const vars = buildThemeVars(clean);
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
  ensureFonts([clean.headingFont, clean.bodyFont]);
  if (JSON.stringify(clean) !== JSON.stringify(current)) {
    current = clean;
    listeners.forEach((fn) => fn());
  }
  if (persist) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(clean));
    } catch {
      /* storage unavailable */
    }
  }
}

export function readCachedTheme() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
  } catch {
    return null;
  }
}

/**
 * Live preview: the Appearance editor shows the real website in an iframe and posts draft themes to it.
 * Only same-origin messages are accepted, and every theme is sanitised before use.
 */
export function initPreviewBridge() {
  if (window.parent === window) return;
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin || event.data?.type !== 'kasha:theme-preview') return;
    previewing = true;
    applyTheme(event.data.theme, { force: true });
  });
  window.parent.postMessage({ type: 'kasha:preview-ready' }, window.location.origin);
}
