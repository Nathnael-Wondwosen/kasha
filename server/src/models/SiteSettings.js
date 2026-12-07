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
