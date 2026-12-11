import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Service } from '../models/Service.js';
import { Project } from '../models/Project.js';
import { NewsPost } from '../models/NewsPost.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { Vacancy } from '../models/Vacancy.js';
import { QuoteRequest } from '../models/QuoteRequest.js';
import { SiteSettings } from '../models/SiteSettings.js';

async function seed() {
  await connectDatabase();

  // 1. Default Admin Users
  const adminEmail = 'admin@kasha-placeholder.com';
  if (!(await User.findOne({ email: adminEmail }))) {
    await User.create([
      {
        name: 'Super Admin [Placeholder]',
        email: adminEmail,
        passwordHash: await User.hashPassword('Admin@12345'),
        role: 'super_admin',
      },
      {
        name: 'Export Sales Lead [Placeholder]',
        email: 'sales@kasha-placeholder.com',
        passwordHash: await User.hashPassword('Sales@12345'),
        role: 'sales',
      },
      {
        name: 'HR Coordinator [Placeholder]',
        email: 'hr@kasha-placeholder.com',
        passwordHash: await User.hashPassword('Hr@12345'),
        role: 'hr',
      },
    ]);
  }

  // 2. Site Settings (editable from dashboard)
  await SiteSettings.findOneAndUpdate(
    { singletonKey: 'primary' },
    {
      $setOnInsert: {
        companyName: 'Kasha Trading [Placeholder]',
        tagline: 'Ethiopian Fresh Produce & Agricultural Exports',
        contacts: {
          email: 'exports@kasha-placeholder.com',
          phone: '+251 11 000 0000 [Placeholder]',
          whatsapp: '+251900000000',
          telegram: '@kasha_trading_placeholder',
          address: 'Bole Sub-City, Addis Ababa, Ethiopia [Placeholder]',
        },
        hero: {
          badge: 'ETHIOPIAN FARM-TO-PORT EXPORT PARTNER',
          headlineStart: 'Cultivating premium',
          headlineAccent: 'agricultural exports',
          subtitle:
            'Direct farm-gate sourcing, cold-chain grading, and reliable international logistics from Ethiopia to global wholesale markets.',
          heroImageUrl: '/images/hero-farm.jpg',
          metricLabel: 'COLD-CHAIN COMPLIANCE [SAMPLE]',
          metricValue: '99.2%',
        },
        keyFigures: [
          { label: 'Annual Export Capacity [Placeholder]', value: '12,000+ MT', isPlaceholder: true },
          { label: 'Partner Outgrower Farms [Placeholder]', value: '180+', isPlaceholder: true },
          { label: 'Destination Markets [Placeholder]', value: '14 Countries', isPlaceholder: true },
          { label: 'Packhouse Cold Storage [Placeholder]', value: '4°C – 12°C', isPlaceholder: true },
        ],
        certifications: [
          { name: 'GlobalG.A.P.', code: 'GGN-PLACEHOLDER', status: 'Placeholder — Pending Verification' },
          { name: 'HACCP Food Safety', code: 'HACCP-PLACEHOLDER', status: 'Placeholder — Pending Verification' },
          { name: 'ISO 22000', code: 'ISO-PLACEHOLDER', status: 'Placeholder — Pending Verification' },
          { name: 'Phytosanitary Export Licence', code: 'MOA-ETH-PLACEHOLDER', status: 'Placeholder — Pending Verification' },
        ],
        about: {
          story:
            'Founded to connect Ethiopia’s fertile highland and Rift Valley growers with discerning international buyers. [Replace this placeholder story with confirmed company history via the Admin Dashboard.]',
          mission:
            'Deliver traceable, export-grade Ethiopian produce with dependable cold-chain execution and fair grower partnerships.',
          vision:
            'To be East Africa’s most trusted agricultural export and sourcing partner for global wholesalers and retailers.',
          values: ['Traceability & Food Safety', 'Cold-Chain Discipline', 'Fair Grower Partnerships', 'Transparent Trade'],
          leadership: [
            { name: '[Placeholder Name]', role: 'Managing Director', bio: 'Add confirmed leadership bio in Admin Settings.' },
            { name: '[Placeholder Name]', role: 'Head of Export & Logistics', bio: 'Add confirmed leadership bio in Admin Settings.' },
            { name: '[Placeholder Name]', role: 'Quality & Agronomy Lead', bio: 'Add confirmed leadership bio in Admin Settings.' },
          ],
          milestones: [
            { year: '2021 [Sample]', title: 'Company Incorporation', detail: 'Placeholder milestone — update with verified founding date.' },
            { year: '2023 [Sample]', title: 'Rift Valley Packhouse', detail: 'Placeholder milestone — cold-chain grading facility.' },
            { year: '2025 [Sample]', title: 'GCC & EU Air/Sea Corridors', detail: 'Placeholder milestone — expanded chilled export routes.' },
          ],
        },
      },
    },
    { upsert: true }
  );

  // 3. Products
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany([
      {
        name: 'Hass Avocado',
        slug: 'hass-avocado',
        category: 'fruits',
        shortDescription: 'High-oil-content export-grade Hass avocados harvested from Ethiopian highlands.',
        origin: 'Sidama & Jimma Highlands [Placeholder]',
        grade: 'Class I Export',
        packaging: '4 kg / 10 kg ventilated cartons',
        minOrder: '1 × 40ft Reefer (approx. 20 MT)',
        hsCode: '0804.40',
        shelfLife: '28–35 days at 5°C',
        storageTemp: '5°C – 7°C',
        seasonMonths: [1, 2, 3, 4, 8, 9, 10, 11, 12],
        featured: true,
        imageUrl: '/images/product-avocado.jpg',
        specs: [
          { label: 'Dry Matter', value: '22% – 26% [Sample]' },
          { label: 'Count / 4kg', value: '14 – 24 pcs' },
        ],
        am: { name: 'ሀስ አቮካዶ', shortDescription: 'ከኢትዮጵያ ደጋማ አካባቢዎች የሚመረት ለውጭ ገበያ የሚቀርብ አቮካዶ' },
      },
      {
        name: 'Fine Green Beans',
        slug: 'fine-green-beans',
        category: 'vegetables',
        shortDescription: 'Hand-picked, trimmed fine & extra-fine French beans hydro-cooled within 2 hours of harvest.',
        origin: 'Central Rift Valley [Placeholder]',
        grade: 'Extra Fine / Fine',
        packaging: '2 kg / 5 kg punnets or loose cartons',
        minOrder: '2 MT (Air Freight)',
        hsCode: '0708.20',
        shelfLife: '10–14 days at 4°C',
        storageTemp: '4°C – 6°C',
        seasonMonths: [1, 2, 3, 4, 5, 10, 11, 12],
        featured: true,
        imageUrl: '/images/product-green-beans.jpg',
        specs: [
          { label: 'Diameter', value: '6 – 9 mm [Sample]' },
          { label: 'Dispatch', value: 'Bole Cargo Air Freight' },
        ],
        am: { name: 'አረንጓዴ ቦሎቄ', shortDescription: 'በቅዝቃዜ ሰንሰለት ተጠብቆ በአየር የሚላክ አረንጓዴ ቦሎቄ' },
      },
      {
        name: 'Red & White Onion',
        slug: 'red-white-onion',
        category: 'vegetables',
        shortDescription: 'Firm, cured dry onions graded by bulb diameter for regional and GCC wholesale buyers.',
        origin: 'Awash & Ziway Basin [Placeholder]',
        grade: 'Export Grade A',
        packaging: '10 kg / 20 kg mesh bags',
        minOrder: '1 × 40ft Container (26 MT)',
        hsCode: '0703.10',
        shelfLife: '60–90 days',
        storageTemp: '10°C – 15°C',
        seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        featured: true,
        imageUrl: '/images/outgrower-farmers.jpg',
        specs: [
          { label: 'Bulb Size', value: '45 – 75 mm [Sample]' },
          { label: 'Curing', value: 'Sun & forced-air cured' },
        ],
        am: { name: 'ቀይ እና ነጭ ሽንኩርት', shortDescription: 'ለጅምላ ገበያ የተመረጠ የኢትዮጵያ ሽንኩርት' },
      },
      {
        name: 'Fresh Mango (Tommy Atkins / Kent)',
        slug: 'fresh-mango',
        category: 'fruits',
        shortDescription: 'Aromatic, sun-ripened Ethiopian mangoes hot-water treated and export-packed.',
        origin: 'Arba Minch & Upper Awash [Placeholder]',
        grade: 'Class I Export',
        packaging: '4 kg single-layer cartons',
        minOrder: '5 MT (Air) / 20 MT (Sea)',
        hsCode: '0804.50',
        shelfLife: '18–24 days at 10°C',
        storageTemp: '10°C – 12°C',
        seasonMonths: [3, 4, 5, 6, 7],
        featured: true,
        imageUrl: '/images/product-mango.jpg',
        specs: [
          { label: 'Brix', value: '13° – 16° [Sample]' },
          { label: 'Treatment', value: 'Hot-water dipped' },
        ],
        am: { name: 'ማንጎ', shortDescription: 'ከአርባ ምንጭ እና አዋሽ የተሰበሰበ ትኩስ ማንጎ' },
      },
      {
        name: 'Washed Arabica Green Coffee',
        slug: 'washed-arabica-coffee',
        category: 'coffee_pulses',
        shortDescription: 'Traceable specialty & commercial-grade washed Arabica lots from southern Ethiopia.',
        origin: 'Yirgacheffe / Guji [Placeholder]',
        grade: 'Grade 1 & Grade 2',
        packaging: '60 kg jute bags with GrainPro liner',
        minOrder: '1 × 20ft Container (19.2 MT)',
        hsCode: '0901.11',
        shelfLife: '12 months',
        storageTemp: 'Ambient dry (15°C – 20°C)',
        seasonMonths: [1, 2, 3, 4, 5, 6, 11, 12],
        featured: true,
        imageUrl: '/images/product-coffee-herbs.jpg',
        specs: [
          { label: 'Moisture', value: '10.5% – 11.5%' },
          { label: 'Cup Score', value: '84+ [Sample]' },
        ],
        am: { name: 'የታጠበ አረቢካ ቡና', shortDescription: 'ከደቡብ ኢትዮጵያ የሚገኝ ጥራት ያለው ቡና' },
      },
      {
        name: 'Fresh Rosemary & Basil',
        slug: 'fresh-rosemary-basil',
        category: 'herbs_spices',
        shortDescription: 'Aromatic culinary herbs cut at dawn and air-freighted in temperature-controlled cartons.',
        origin: 'Debre Zeit / Bishoftu [Placeholder]',
        grade: 'Culinary Export A',
        packaging: '1 kg / 2 kg insulated cartons',
        minOrder: '500 kg (Air Freight)',
        hsCode: '0709.99',
        shelfLife: '10–12 days at 4°C',
        storageTemp: '2°C – 4°C',
        seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        featured: false,
        imageUrl: '/images/product-coffee-herbs.jpg',
        specs: [
          { label: 'Stem Length', value: '12 – 18 cm' },
          { label: 'Residue', value: 'MRL compliant [Sample]' },
        ],
        am: { name: 'ሮዝሜሪ እና ባሲል', shortDescription: 'ትኩስ የምግብ ቅመማ ቅመሞች' },
      },
    ]);
  }

  // 4. Services
  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany([
      {
        title: 'Fresh Produce Export',
        slug: 'fresh-produce-export',
        category: 'export',
        order: 1,
        summary: 'End-to-end air and sea freight export of Ethiopian fruits, vegetables, and herbs with phytosanitary & customs clearance.',
        highlights: ['Bole Airport chilled air cargo', 'Djibouti Port reefer containers', 'Full export documentation & CoO'],
        imageUrl: '/images/cargo-logistics.jpg',
      },
      {
        title: 'Import & Strategic Sourcing',
        slug: 'import-strategic-sourcing',
        category: 'import_sourcing',
        order: 2,
        summary: 'Verified agricultural inputs, packaging materials, and commodity sourcing subject to confirmed buyer mandates.',
        highlights: ['Supplier vetting & pre-shipment inspection', 'Port-to-warehouse clearance', 'Compliant LC & CAD settlement'],
        imageUrl: '/images/packhouse-coldchain.jpg',
      },
      {
        title: 'Wholesale Supply Programmes',
        slug: 'wholesale-supply-programmes',
        category: 'wholesale',
        order: 3,
        summary: 'Contracted weekly and seasonal volume programmes tailored for regional distributors, supermarkets, and processors.',
        highlights: ['Locked seasonal pricing', 'Custom private-label cartons', 'Consistent grading & sizing'],
        imageUrl: '/images/product-green-beans.jpg',
      },
      {
        title: 'Agricultural Production & Outgrowers',
        slug: 'agricultural-production',
        category: 'production',
        order: 4,
        summary: 'Nucleus farm management and agronomy support for partnered smallholder cooperatives across Ethiopia.',
        highlights: ['Drip irrigation & GAP training', 'Harvest scheduling & traceability', 'Post-harvest packhouse intake'],
        imageUrl: '/images/outgrower-farmers.jpg',
      },
    ]);
  }

  // 5. Projects (Placeholder)
  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany([
      {
        title: 'Rift Valley Cold-Chain Packhouse',
        slug: 'rift-valley-packhouse',
        tag: 'INFRASTRUCTURE [PLACEHOLDER]',
        location: 'Ziway / Batu, Ethiopia [Placeholder]',
        summary: 'Pre-cooling, hydro-cooling, and optical grading hub designed to preserve field freshness within 2 hours of harvest.',
        impactMetric: '40 MT/day capacity [Sample]',
        featured: true,
        imageUrl: '/images/packhouse-coldchain.jpg',
      },
      {
        title: 'Sidama Avocado Outgrower Network',
        slug: 'sidama-avocado-network',
        tag: 'OUTGROWER PROGRAMME [PLACEHOLDER]',
        location: 'Sidama Region, Ethiopia [Placeholder]',
        summary: 'Agronomy extension, grafting support, and guaranteed off-take contracts with highland smallholder cooperatives.',
        impactMetric: '120+ growers [Sample]',
        featured: true,
        imageUrl: '/images/outgrower-farmers.jpg',
      },
      {
        title: 'GCC Chilled Air-Cargo Corridor',
        slug: 'gcc-air-cargo-corridor',
        tag: 'EXPORT LOGISTICS [PLACEHOLDER]',
        location: 'Addis Ababa → Dubai / Doha',
        summary: 'Scheduled 3x-weekly temperature-monitored air shipments for fine green beans, herbs, and tree-ripened mangoes.',
        impactMetric: '< 24h farm-to-market [Sample]',
        featured: true,
        imageUrl: '/images/cargo-logistics.jpg',
      },
    ]);
  }

  // 6. News
  if ((await NewsPost.countDocuments()) === 0) {
    const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
    const sampleNote =
      '> Sample article. Replace it with confirmed company news from Admin → News.';
    await NewsPost.insertMany([
      {
        title: '2026 Hass Avocado Harvest Window Opens [Sample]',
        slug: '2026-hass-avocado-harvest',
        category: 'Harvest Updates',
        excerpt:
          'Early maturity testing confirms 23%+ dry matter across our partner highland orchards. Pre-season allocations are now open.',
        body: [
          sampleNote,
          'Maturity testing across our partner orchards in the Sidama and Jimma highlands confirms the new Hass avocado season is ready to open.',
          '## What buyers can expect',
          '- Class I export fruit, sized 12 to 24 per 4 kg carton',
          '- Weekly reefer programmes from the second half of the month',
          '- Air freight available for urgent and sample orders',
          '## Reserving volume',
          'Contact our export desk with your destination port, preferred Incoterm and weekly volume to reserve an allocation for the season.',
        ].join('\n\n'),
        imageUrl: '/images/product-avocado.jpg',
        imageAlt: 'Export cartons of Hass avocados',
        tags: ['Avocado', 'Harvest'],
        featured: true,
        publishedAt: daysAgo(3),
      },
      {
        title: 'Packhouse Cold-Room Calibration Completed [Sample]',
        slug: 'packhouse-cold-room-calibration',
        category: 'Operations',
        excerpt:
          'Annual thermal mapping and pre-cooling calibration completed ahead of peak European and Gulf green bean demand.',
        body: [
          sampleNote,
          'Our Rift Valley packhouse has completed its annual thermal mapping and pre-cooling calibration.',
          '## Why it matters',
          'Consistent cold-room temperatures protect shelf life from the field to the aircraft, especially for fine green beans and herbs.',
        ].join('\n\n'),
        imageUrl: '/images/packhouse-coldchain.jpg',
        imageAlt: 'Packhouse team grading green beans',
        tags: ['Cold chain', 'Quality'],
        publishedAt: daysAgo(12),
      },
      {
        title: 'Outgrower GAP Training Season Begins [Sample]',
        slug: 'outgrower-gap-training-season',
        category: 'Community',
        excerpt: 'Field days on safe spraying, harvest hygiene and record keeping for our partner cooperatives.',
        body: [
          sampleNote,
          'This season our agronomy team is running field days with partner cooperatives across the Central Rift Valley.',
          '- Safe and recorded crop protection',
          '- Harvest hygiene and field handling',
          '- Traceability and record keeping',
        ].join('\n\n'),
        imageUrl: '/images/outgrower-farmers.jpg',
        imageAlt: 'Farmers with an agronomist in the field',
        tags: ['Outgrowers', 'Training'],
        publishedAt: daysAgo(25),
      },
      {
        title: 'Additional Weekly Air-Cargo Slot Secured [Sample]',
        slug: 'additional-air-cargo-slot',
        category: 'Logistics',
        excerpt: 'An extra weekly chilled air-cargo allocation from Addis Ababa to the Gulf supports growing fresh produce volumes.',
        body: [
          sampleNote,
          'We have secured an additional weekly chilled allocation from Bole cargo terminal to Gulf destinations.',
        ].join('\n\n'),
        imageUrl: '/images/cargo-logistics.jpg',
        imageAlt: 'Export cargo ready for loading',
        tags: ['Air freight', 'GCC'],
        publishedAt: daysAgo(40),
      },
    ]);
  }

  // 7. Gallery
  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany([
      {
        title: 'Highland Orchard Cultivation [Sample]',
        category: 'farm',
        caption: 'Placeholder farm photography — replace with actual company farm photos.',
        imageUrl: '/images/hero-farm.jpg',
      },
      {
        title: 'Export Grading & Carton Packing [Sample]',
        category: 'packhouse',
        caption: 'Placeholder packhouse photo — update via Admin Gallery.',
        imageUrl: '/images/packhouse-coldchain.jpg',
      },
      {
        title: 'Reefer Container & Air Pallet Loading [Sample]',
        category: 'shipment',
        caption: 'Placeholder shipment photo.',
        imageUrl: '/images/cargo-logistics.jpg',
      },
    ]);
  }

  // 8. Vacancies
  if ((await Vacancy.countDocuments()) === 0) {
    await Vacancy.insertMany([
      {
        title: 'Export Documentation & Logistics Officer [Sample]',
        department: 'Export Operations',
        location: 'Addis Ababa, Ethiopia',
        employmentType: 'Full-time',
        description: 'Coordinate phytosanitary certificates, customs clearance, air/sea booking, and buyer shipping documents.',
        requirements: ['BA in Logistics, International Trade, or Supply Chain', '2+ years in Ethiopian agricultural export', 'Fluent English & Amharic'],
        status: 'open',
      },
      {
        title: 'Packhouse Quality Assurance Supervisor [Sample]',
        department: 'Quality & Cold Chain',
        location: 'Rift Valley / Ziway',
        employmentType: 'Full-time',
        description: 'Oversee incoming produce grading, cold-room temperature logs, and GlobalG.A.P. / HACCP compliance.',
        requirements: ['BSc in Food Science, Agronomy, or Horticulture', 'Experience with fresh produce export standards'],
        status: 'open',
      },
    ]);
  }

  // 9. Sample Quote Request
  if ((await QuoteRequest.countDocuments()) === 0) {
    await QuoteRequest.create({
      buyerName: 'Sample Buyer [Placeholder]',
      company: 'Gulf Fresh Trading LLC [Sample]',
      email: 'procurement@example.com',
      phone: '+971 50 000 0000',
      productName: 'Hass Avocado',
      quantity: 20,
      unit: 'MT',
      destination: 'Jebel Ali Port, Dubai (UAE)',
      incoterm: 'CIF',
      targetDate: new Date(Date.now() + 21 * 86400000),
      notes: 'Sample RFQ entry for dashboard demonstration.',
      status: 'new',
    });
  }

  console.log('[seed] Database seeded successfully.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[seed] Error:', err);
  process.exit(1);
});
