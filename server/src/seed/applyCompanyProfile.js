/*
 * Loads the company profile into an existing database.
 *
 *   npm run apply-profile            shows what would change, writes nothing
 *   npm run apply-profile -- --apply backs up, then writes
 *
 * Only the site settings change. The previous settings are saved to server/backups/ first.
 * The logo and top bar chosen in the admin are kept.
 */
import { mkdir, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { COMPANY } from './companyProfile.js';

async function run() {
  const apply = process.argv.includes('--apply');
  await connectDatabase();

  const current = await SiteSettings.findOne({ singletonKey: 'primary' }).lean();
  // Colours only: fonts, shapes and hero layout chosen in Admin → Appearance are kept.
  const colours = ['preset', 'primary', 'dark', 'accent', 'fresh', 'neutral', 'colors'];
  const { theme, ...content } = COMPANY;
  const themeUpdate = Object.fromEntries(colours.map((k) => [`theme.${k}`, theme[k]]));
  const update = { ...content, ...themeUpdate, keyFigures: [], certifications: [], socialLinks: { linkedin: '', facebook: '', instagram: '', x: '' }, companyProfileUrl: current?.companyProfileUrl || '' };
  console.log(`[profile] Company name: "${current?.companyName ?? '(none)'}" -> "${COMPANY.companyName}"`);
  console.log(`[profile] Email: "${current?.contacts?.email ?? '(none)'}" -> "${COMPANY.contacts.email}"`);
  console.log('[profile] Also replaced: tagline, contacts, hero, about, SEO, theme colours, key figures, certifications, social links.');
  console.log('[profile] Products, services, projects, news, gallery and vacancies are not changed.');

  if (!apply) {
    console.log('[profile] Dry run only. Add --apply to write these changes.');
    return;
  }

  const dir = fileURLToPath(new URL('../../backups/', import.meta.url));
  await mkdir(dir, { recursive: true });
  const file = `${dir}before-profile-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  await writeFile(file, JSON.stringify({ settings: current }, null, 2));
  console.log(`[profile] Backup written to ${file}`);

  await SiteSettings.findOneAndUpdate({ singletonKey: 'primary' }, { $set: update }, { upsert: true, runValidators: true });
  console.log('[profile] Done.');
}

run()
  .catch((err) => {
    console.error('[profile] Error:', err);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
