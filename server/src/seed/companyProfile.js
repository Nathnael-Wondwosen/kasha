/*
 * Kasha Forest General Trading P.L.C. — site content from the company profile.
 * Used for new installs (model defaults and seed.js) and by applyCompanyProfile.js.
 * Anything the profile does not state (phone, hours, certificates, figures) is left empty on purpose.
 */
export const COMPANY = {
  companyName: 'Kasha Forest General Trading P.L.C.',
  tagline: 'Import & export of agricultural products and industrial plant solutions',
  contacts: {
    email: 'kashatrading@gmail.com',
    phone: '',
    whatsapp: '',
    telegram: '',
    address: 'Addisugebeya, Addis Ababa, Ethiopia',
    hours: '',
    mapEmbedUrl: 'https://www.google.com/maps?q=Addisugebeya,+Addis+Ababa,+Ethiopia&output=embed',
  },
  seo: {
    metaTitle: 'Kasha Forest General Trading | Import & Export Ethiopia',
    metaDescription:
      'Reliable import and export company in Addisugebeya, Addis Ababa: agricultural products and industrial plant supplies for institutions, businesses and NGOs.',
    keywords:
      'Kasha Forest General Trading, import export Ethiopia, agricultural products Addis Ababa, industrial plant supplier Ethiopia',
  },
  hero: {
    badge: 'Addisugebeya, Addis Ababa, Ethiopia',
    headlineStart: 'Trusted Import & Export Partner for',
    headlineAccent: 'Agricultural Products & Industrial Plants',
    subtitle:
      'Delivering reliable bulk sourcing and trade solutions across Ethiopia and international markets for government, private sector, wholesale, and NGO partners.',
    heroImageUrl: '/images/hero-farm.jpg',
    metricLabel: '',
    metricValue: '',
  },
  about: {
    story:
      'Based in Addisugebeya, Addis Ababa, Kasha Forest General Trading P.L.C. is a general trading company dedicated to bridging supply and demand through efficient import and export operations. We focus on two core pillars: agricultural commodities and industrial plant solutions. By combining strong supplier networks with transparent business practices, we serve as a dependable procurement partner for government bodies, private businesses, wholesalers, and non-governmental organizations.',
    mission:
      'To provide reliable, high-quality agricultural products and industrial plant supplies through transparent, timely, and scalable import/export services.',
    vision:
      'To become a leading and trusted general trading partner in Ethiopia and the wider region, recognized for supply chain excellence and long-term institutional partnerships.',
    values: ['Integrity', 'Reliability', 'Quality Compliance', 'Partnership', 'Efficiency'],
    leadership: [],
    milestones: [],
  },
  theme: {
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
  },
};
