import mongoose from 'mongoose';
import { COMPANY } from '../seed/companyProfile.js';

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    companyName: { type: String, default: COMPANY.companyName },
    tagline: { type: String, default: COMPANY.tagline },
    logoUrl: { type: String, default: '' },
    companyProfileUrl: { type: String, default: '' },
    contacts: {
      email: { type: String, default: COMPANY.contacts.email },
      phone: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
      telegram: { type: String, default: '' },
      address: { type: String, default: COMPANY.contacts.address },
      hours: { type: String, default: '' },
      mapEmbedUrl: { type: String, default: COMPANY.contacts.mapEmbedUrl },
    },
    // Contact strip above the navigation. Items with no text use the matching contact detail.
    topBar: {
      enabled: { type: Boolean, default: true },
      items: {
        type: [
          {
            _id: false,
            type: { type: String, enum: ['address', 'phone', 'email', 'whatsapp', 'hours', 'note'], required: true },
            text: { type: String, default: '', maxlength: 120 },
            side: { type: String, enum: ['left', 'right'], default: 'right' },
          },
        ],
        default: () => [
          { type: 'address', text: '', side: 'left' },
          { type: 'phone', text: '', side: 'right' },
          { type: 'email', text: '', side: 'right' },
        ],
      },
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      x: { type: String, default: '' },
    },
    seo: {
      metaTitle: { type: String, default: COMPANY.seo.metaTitle },
      metaDescription: { type: String, default: COMPANY.seo.metaDescription },
      keywords: { type: String, default: COMPANY.seo.keywords },
    },
    hero: {
      badge: { type: String, default: COMPANY.hero.badge },
      headlineStart: { type: String, default: COMPANY.hero.headlineStart },
      headlineAccent: { type: String, default: COMPANY.hero.headlineAccent },
      subtitle: { type: String, default: COMPANY.hero.subtitle },
      heroImageUrl: { type: String, default: '' },
      metricLabel: { type: String, default: '' },
      metricValue: { type: String, default: '' },
    },
    // Admin → Appearance. Values are validated against a whitelist (utils/theme.js) before saving.
    theme: {
      preset: { type: String, default: 'kasha-forest' },
      primary: { type: String, default: '#1E5631' },
      dark: { type: String, default: '#14251C' },
      accent: { type: String, default: '#9FD8B0' },
      fresh: { type: String, default: '#8BC79C' },
      headingFont: { type: String, default: 'manrope' },
      bodyFont: { type: String, default: 'inter' },
      headingWeight: { type: Number, default: 640 },
      textSize: { type: String, default: 'standard' },
      headingTracking: { type: String, default: 'tight' },
      buttonShape: { type: String, default: 'pill' },
      cornerStyle: { type: String, default: 'rounded' },
      neutral: { type: String, default: 'gray' },
      heroStyle: { type: String, default: 'slideshow' },
      // Per-role colour overrides (token → hex); roles not listed are derived from the brand colours.
      colors: { type: mongoose.Schema.Types.Mixed, default: () => ({ ...COMPANY.theme.colors }) },
    },
    keyFigures: [
      {
        label: { type: String },
        value: { type: String },
        isPlaceholder: { type: Boolean, default: true },
      },
    ],
    certifications: [
      {
        name: { type: String },
        code: { type: String },
        status: { type: String, default: '' },
      },
    ],
    about: {
      story: { type: String, default: '' },
      mission: { type: String, default: '' },
      vision: { type: String, default: '' },
      values: { type: [String], default: [] },
      leadership: [
        {
          name: { type: String },
          role: { type: String },
          bio: { type: String },
        },
      ],
      milestones: [
        {
          year: { type: String },
          title: { type: String },
          detail: { type: String },
        },
      ],
    },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);
