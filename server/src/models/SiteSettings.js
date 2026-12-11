import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    companyName: { type: String, default: 'Kasha Trading [Placeholder]' },
    tagline: { type: String, default: 'Ethiopian Fresh Produce & Agricultural Exports' },
    logoUrl: { type: String, default: '' },
    companyProfileUrl: { type: String, default: '' },
    contacts: {
      email: { type: String, default: 'exports@example-kasha.com' },
      phone: { type: String, default: '+251 11 000 0000' },
      whatsapp: { type: String, default: '+251900000000' },
      telegram: { type: String, default: '@kasha_exports_placeholder' },
      address: { type: String, default: 'Bole Sub-City, Addis Ababa, Ethiopia [Placeholder]' },
      mapEmbedUrl: { type: String, default: '' },
    },
    socialLinks: {
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      x: { type: String, default: '' },
    },
    seo: {
      metaTitle: { type: String, default: 'Kasha Trading | Fresh Ethiopian Produce & Agricultural Exports' },
      metaDescription: {
        type: String,
        default: 'Export-grade Ethiopian fruits, vegetables, pulses, and specialty agricultural commodities with end-to-end cold chain.',
      },
      keywords: { type: String, default: 'Kasha Trading, Ethiopia export, fresh produce export, avocado, green beans, coffee' },
    },
    hero: {
      badge: { type: String, default: 'ETHIOPIAN FARM-TO-PORT EXPORT PARTNER' },
      headlineStart: { type: String, default: 'Cultivating premium' },
      headlineAccent: { type: String, default: 'agricultural exports' },
      subtitle: {
        type: String,
        default:
          'Direct farm-gate sourcing, cold-chain grading, and reliable international logistics from Ethiopia to global wholesale markets.',
      },
      heroImageUrl: { type: String, default: '' },
      metricLabel: { type: String, default: 'COLD-CHAIN COMPLIANCE [SAMPLE]' },
      metricValue: { type: String, default: '99.2%' },
    },
    // Admin → Appearance. Values are validated against a whitelist (utils/theme.js) before saving.
    theme: {
      preset: { type: String, default: 'kasha-blue' },
      primary: { type: String, default: '#2563EB' },
      dark: { type: String, default: '#0B162C' },
      accent: { type: String, default: '#67E8F9' },
      fresh: { type: String, default: '#A3E635' },
      headingFont: { type: String, default: 'manrope' },
      bodyFont: { type: String, default: 'inter' },
      headingWeight: { type: Number, default: 640 },
      textSize: { type: String, default: 'standard' },
      headingTracking: { type: String, default: 'tight' },
      buttonShape: { type: String, default: 'pill' },
      cornerStyle: { type: String, default: 'rounded' },
      neutral: { type: String, default: 'slate' },
      heroStyle: { type: String, default: 'slideshow' },
      // Per-role colour overrides (token → hex); roles not listed are derived from the brand colours.
      colors: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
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
        status: { type: String, default: 'Placeholder — Pending Verification' },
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
