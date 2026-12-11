import { httpError } from './httpError.js';

/*
 * Site theme (Admin → Appearance). Only whitelisted values are stored, so nothing an admin enters can
 * inject CSS. Keep the font ids and option values in sync with client/src/theme/themeOptions.js.
 */
export const THEME_FONTS = {
  heading: ['manrope', 'inter', 'plus-jakarta-sans', 'dm-sans', 'outfit', 'sora', 'fraunces', 'playfair-display', 'source-serif-4'],
  body: ['inter', 'dm-sans', 'plus-jakarta-sans', 'source-sans-3', 'nunito-sans', 'work-sans', 'manrope'],
};
export const THEME_OPTIONS = {
  headingWeight: [500, 560, 600, 640, 720],
  textSize: ['compact', 'standard', 'large'],
  headingTracking: ['tight', 'normal', 'relaxed'],
  buttonShape: ['pill', 'rounded', 'square'],
  cornerStyle: ['rounded', 'soft', 'sharp'],
  neutral: ['slate', 'gray', 'stone', 'zinc'],
  heroStyle: ['slideshow', 'split'],
};
/** Site colour roles an admin may override (empty or missing = derived automatically from the brand colours). */
export const COLOR_TOKENS = [
  'page', 'section', 'card', 'border', 'header', 'footer',
  'heading', 'body', 'muted', 'link', 'onDark',
  'button', 'buttonText', 'button2', 'button2Text', 'buttonDark', 'buttonDarkText',
];
const COLOR_KEYS = ['primary', 'dark', 'accent', 'fresh'];
const HEX = /^#[0-9a-f]{6}$/i;

/** Validates a theme payload; returns a clean object or throws a 400. */
export function cleanTheme(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw httpError(400, 'Theme must be an object.');
  const out = {};

  if (input.preset !== undefined) {
    if (typeof input.preset !== 'string' || !/^[a-z0-9-]{1,40}$/.test(input.preset)) throw httpError(400, 'Invalid preset.');
    out.preset = input.preset;
  }

  for (const key of COLOR_KEYS) {
    if (input[key] === undefined) continue;
    if (typeof input[key] !== 'string' || !HEX.test(input[key])) {
      throw httpError(400, `${key} colour must be a hex value like #2563EB.`);
    }
    out[key] = input[key].toUpperCase();
  }

  if (input.headingFont !== undefined) {
    if (!THEME_FONTS.heading.includes(input.headingFont)) throw httpError(400, 'Unknown heading font.');
    out.headingFont = input.headingFont;
  }
  if (input.bodyFont !== undefined) {
    if (!THEME_FONTS.body.includes(input.bodyFont)) throw httpError(400, 'Unknown body font.');
    out.bodyFont = input.bodyFont;
  }

  for (const [key, allowed] of Object.entries(THEME_OPTIONS)) {
    if (input[key] === undefined) continue;
    const value = key === 'headingWeight' ? Number(input[key]) : input[key];
    if (!allowed.includes(value)) throw httpError(400, `Invalid value for ${key}.`);
    out[key] = value;
  }

  if (input.colors !== undefined) {
    if (!input.colors || typeof input.colors !== 'object' || Array.isArray(input.colors)) {
      throw httpError(400, 'colors must be an object.');
    }
    const colors = {};
    for (const [key, value] of Object.entries(input.colors)) {
      if (!COLOR_TOKENS.includes(key)) throw httpError(400, `Unknown colour role: ${key}.`);
      if (value === '' || value === null) continue; // automatic
      if (typeof value !== 'string' || !HEX.test(value)) throw httpError(400, `${key} colour must be a hex value like #2563EB.`);
      colors[key] = value.toUpperCase();
    }
    out.colors = colors;
  }

  return out;
}
