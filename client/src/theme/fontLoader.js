/*
 * Loads a theme font's @font-face rules the first time the theme needs it. Each import becomes its own small
 * CSS chunk, so visitors only download the fonts the published theme actually uses.
 */
const LOADERS = {
  inter: null, // bundled in fonts.js
  manrope: null, // bundled in fonts.js
  'plus-jakarta-sans': () => import('@fontsource-variable/plus-jakarta-sans/wght.css'),
  'dm-sans': () => import('@fontsource-variable/dm-sans/wght.css'),
  outfit: () => import('@fontsource-variable/outfit/wght.css'),
  sora: () => import('@fontsource-variable/sora/wght.css'),
  fraunces: () => import('@fontsource-variable/fraunces/wght.css'),
  'playfair-display': () => import('@fontsource-variable/playfair-display/wght.css'),
  'source-serif-4': () => import('@fontsource-variable/source-serif-4/wght.css'),
  'source-sans-3': () => import('@fontsource-variable/source-sans-3/wght.css'),
  'nunito-sans': () => import('@fontsource-variable/nunito-sans/wght.css'),
  'work-sans': () => import('@fontsource-variable/work-sans/wght.css'),
};

const loaded = new Set();

export function ensureFonts(ids) {
  for (const id of ids) {
    if (loaded.has(id) || !LOADERS[id]) continue;
    loaded.add(id);
    LOADERS[id]().catch(() => loaded.delete(id));
  }
}

/** Used by the Appearance editor so every font sample renders in its own face. */
export const ensureAllFonts = () => ensureFonts(Object.keys(LOADERS));
