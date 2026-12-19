/*
 * Everything an admin can choose in Admin → Appearance.
 * Keep ids and values in sync with server/src/utils/theme.js (the server only stores whitelisted values).
 */

const SANS_FALLBACK = '"Noto Sans Ethiopic", system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF_FALLBACK = '"Noto Sans Ethiopic", Georgia, "Times New Roman", serif';

/** id → CSS family. All are bundled with the site (src/theme/fonts.js); browsers only download the ones in use. */
export const FONTS = {
  manrope: { label: 'Manrope', family: 'Manrope Variable', style: 'Geometric sans' },
  inter: { label: 'Inter', family: 'Inter Variable', style: 'Neutral sans' },
  'plus-jakarta-sans': { label: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans Variable', style: 'Modern sans' },
  'dm-sans': { label: 'DM Sans', family: 'DM Sans Variable', style: 'Friendly sans' },
  outfit: { label: 'Outfit', family: 'Outfit Variable', style: 'Rounded geometric' },
  sora: { label: 'Sora', family: 'Sora Variable', style: 'Tech sans' },
  fraunces: { label: 'Fraunces', family: 'Fraunces Variable', style: 'Warm serif', serif: true },
  'playfair-display': { label: 'Playfair Display', family: 'Playfair Display Variable', style: 'Classic serif', serif: true },
  'source-serif-4': { label: 'Source Serif 4', family: 'Source Serif 4 Variable', style: 'Editorial serif', serif: true },
  'source-sans-3': { label: 'Source Sans 3', family: 'Source Sans 3 Variable', style: 'Readable sans' },
  'nunito-sans': { label: 'Nunito Sans', family: 'Nunito Sans Variable', style: 'Soft sans' },
  'work-sans': { label: 'Work Sans', family: 'Work Sans Variable', style: 'Grotesque sans' },
};

export const HEADING_FONTS = ['manrope', 'inter', 'plus-jakarta-sans', 'dm-sans', 'outfit', 'sora', 'fraunces', 'playfair-display', 'source-serif-4'];
export const BODY_FONTS = ['inter', 'dm-sans', 'plus-jakarta-sans', 'source-sans-3', 'nunito-sans', 'work-sans', 'manrope'];

export const fontStack = (id) => {
  const font = FONTS[id] || FONTS.inter;
  return `"${font.family}", ${font.serif ? SERIF_FALLBACK : SANS_FALLBACK}`;
};

export const OPTIONS = {
  headingWeight: [
    { value: 500, label: 'Light' },
    { value: 560, label: 'Regular' },
    { value: 600, label: 'Medium' },
    { value: 640, label: 'Semi-bold' },
    { value: 720, label: 'Bold' },
  ],
  textSize: [
    { value: 'compact', label: 'Compact', css: '93.75%' },
    { value: 'standard', label: 'Standard', css: '100%' },
    { value: 'large', label: 'Large', css: '106.25%' },
  ],
  headingTracking: [
    { value: 'tight', label: 'Tight', tight: '-0.02em', tighter: '-0.035em' },
    { value: 'normal', label: 'Normal', tight: '-0.01em', tighter: '-0.018em' },
    { value: 'relaxed', label: 'Open', tight: '0em', tighter: '-0.005em' },
  ],
  buttonShape: [
    { value: 'pill', label: 'Pill', css: '9999px' },
    { value: 'rounded', label: 'Rounded', css: '0.75rem' },
    { value: 'square', label: 'Square', css: '0.3rem' },
  ],
  cornerStyle: [
    { value: 'rounded', label: 'Rounded', scale: '1' },
    { value: 'soft', label: 'Soft', scale: '0.6' },
    { value: 'sharp', label: 'Sharp', scale: '0.28' },
  ],
  /* Homepage hero layout. */
  heroStyle: [
    { value: 'slideshow', label: 'Cinematic slideshow', note: 'Full-screen photos, one per business division' },
    { value: 'split', label: 'Split with image card', note: 'Light layout: message on the left, photo card on the right' },
  ],
  /* Grey family used for body text, borders and soft backgrounds. */
  neutral: [
    { value: 'slate', label: 'Cool', swatch: '#64748B' },
    { value: 'gray', label: 'Neutral', swatch: '#6B7280' },
    { value: 'stone', label: 'Warm', swatch: '#78716C' },
    { value: 'zinc', label: 'Soft', swatch: '#71717A' },
  ],
};

/**
 * Every colour role on the website. Each role is derived from the brand colours unless the admin sets it
 * (theme.colors[id]). Keep ids in sync with COLOR_TOKENS in server/src/utils/theme.js.
 */
export const COLOR_GROUPS = [
  {
    id: 'surfaces',
    label: 'Backgrounds & surfaces',
    tokens: [
      { id: 'page', label: 'Page background', hint: 'Behind every page' },
      { id: 'section', label: 'Soft background', hint: 'Alternate sections, chips and hover states' },
      { id: 'card', label: 'Cards & panels', hint: 'Product, news and info cards, forms, menus' },
      { id: 'border', label: 'Borders & dividers', hint: 'Card outlines, lines and table rules' },
      { id: 'header', label: 'Header (scrolled)', hint: 'Top navigation bar once the page scrolls' },
      { id: 'footer', label: 'Footer', hint: 'Footer text colours adjust automatically' },
    ],
  },
  {
    id: 'text',
    label: 'Text',
    tokens: [
      { id: 'heading', label: 'Headings', hint: 'Titles and strong labels' },
      { id: 'body', label: 'Body text', hint: 'Paragraphs and descriptions' },
      { id: 'muted', label: 'Secondary text', hint: 'Captions, dates and helper text' },
      { id: 'link', label: 'Links & labels', hint: 'Text links, eyebrows and icons' },
      { id: 'onDark', label: 'Text on dark', hint: 'Hero, dark sections and coloured buttons' },
    ],
  },
  {
    id: 'buttons',
    label: 'Buttons',
    tokens: [
      { id: 'button', label: 'Main button', hint: 'Request a quote, Send, Apply' },
      { id: 'buttonText', label: 'Main button text' },
      { id: 'button2', label: 'Secondary button', hint: 'Outlined buttons next to the main one' },
      { id: 'button2Text', label: 'Secondary button text' },
      { id: 'buttonDark', label: 'Button on dark', hint: 'Main button over photos and dark sections' },
      { id: 'buttonDarkText', label: 'Button on dark text' },
    ],
  },
];
export const COLOR_TOKENS = COLOR_GROUPS.flatMap((g) => g.tokens.map((t) => t.id));

export const DEFAULT_THEME = {
  preset: 'kasha-forest',
  primary: '#1E5631',
  dark: '#14251C',
  accent: '#9FD8B0',
  fresh: '#8BC79C',
  headingFont: 'manrope',
  bodyFont: 'inter',
  headingWeight: 640,
  textSize: 'standard',
  headingTracking: 'tight',
  buttonShape: 'pill',
  cornerStyle: 'rounded',
  neutral: 'gray',
  heroStyle: 'slideshow',
  colors: { heading: '#1A202C', body: '#4A5568', section: '#F7FAFC', border: '#E2E8F0' },
};

/* The earlier blue look, kept as a preset. The other presets are built on it. */
const BLUE_THEME = {
  ...DEFAULT_THEME,
  preset: 'kasha-blue',
  primary: '#2563EB',
  dark: '#0B162C',
  accent: '#67E8F9',
  fresh: '#A3E635',
  neutral: 'slate',
  colors: {},
};

/** Curated starting points. Each one passes the contrast checks in the Appearance editor. */
export const PRESETS = [
  { id: 'kasha-forest', name: 'Kasha Forest', note: 'White, gray and forest green', theme: DEFAULT_THEME },
  { id: 'kasha-blue', name: 'Kasha Blue', note: 'The earlier blue look', theme: BLUE_THEME },
  {
    id: 'highland-green',
    name: 'Highland Green',
    note: 'Fresh, agricultural',
    theme: { ...BLUE_THEME, primary: '#15803D', dark: '#0C1A13', accent: '#86EFAC', fresh: '#FACC15', headingFont: 'plus-jakarta-sans', bodyFont: 'inter', neutral: 'gray', colors: { section: '#F5F9F4' } },
  },
  {
    id: 'coffee-earth',
    name: 'Coffee & Earth',
    note: 'Warm, premium origin',
    theme: { ...BLUE_THEME, primary: '#B45309', dark: '#1C1410', accent: '#FCD34D', fresh: '#A3E635', headingFont: 'fraunces', bodyFont: 'source-sans-3', headingWeight: 600, headingTracking: 'normal', buttonShape: 'rounded', cornerStyle: 'soft', neutral: 'stone', colors: { page: '#FFFDF9', section: '#FCF9F4', border: '#EADFD2', heading: '#2A1D14' } },
  },
  {
    id: 'teal-trade',
    name: 'Teal Trade',
    note: 'Calm, modern logistics',
    theme: { ...BLUE_THEME, primary: '#0F766E', dark: '#071A1E', accent: '#5EEAD4', fresh: '#BEF264', headingFont: 'sora', bodyFont: 'dm-sans', headingWeight: 600 },
  },
  {
    id: 'navy-gold',
    name: 'Navy & Gold',
    note: 'Classic corporate',
    theme: { ...BLUE_THEME, primary: '#1E3A8A', dark: '#0A1428', accent: '#FCD34D', fresh: '#A3E635', headingFont: 'playfair-display', bodyFont: 'inter', headingWeight: 600, headingTracking: 'normal', buttonShape: 'square', cornerStyle: 'sharp', colors: { section: '#FAF9F5', buttonDark: '#FCD34D' } },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    note: 'Minimal, understated',
    theme: { ...BLUE_THEME, primary: '#334155', dark: '#0F1115', accent: '#CBD5E1', fresh: '#A3E635', headingFont: 'inter', bodyFont: 'inter', headingWeight: 600, buttonShape: 'rounded', cornerStyle: 'soft', neutral: 'zinc' },
  },
];
