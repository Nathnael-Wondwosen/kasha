/*
 * Fixed page copy from the company profile. Contact details, hero text, about/mission/vision and the
 * theme are editable in the admin dashboard; their first-load values are in fallbackData.js.
 */
import { Building2, Factory, Globe2, HandHeart, MapPin, PackageCheck, ShieldCheck, Sprout, Store, Boxes } from 'lucide-react';

export const SUMMARY =
  'Kasha Forest General Trading P.L.C. is a reliable import and export company based in Addisugebeya, Addis Ababa, Ethiopia. We specialize in sourcing and supplying agricultural products and industrial plant inputs/solutions for government institutions, private enterprises, wholesalers, and NGOs.';

export const VALUE_PROPS = [
  { icon: Globe2, title: 'Import & Export Expertise', text: 'Efficient import and export operations, backed by strong supplier networks.' },
  { icon: Boxes, title: 'Bulk & Institutional Supply', text: 'Sourcing for institutional, commercial and wholesale volumes.' },
  { icon: ShieldCheck, title: 'Quality Assurance', text: 'Quality compliance and transparent business practices on every order.' },
  { icon: MapPin, title: 'Local Presence in Addisugebeya', text: 'Based in Addisugebeya, Addis Ababa.' },
];

export const DIVISIONS = [
  {
    id: 'agricultural',
    category: 'Agricultural Products',
    icon: Sprout,
    title: 'Agricultural Products (Import & Export)',
    text: 'Sourcing and supplying quality agricultural commodities for both domestic bulk distribution and international export markets.',
    image: '/images/outgrower-farmers.jpg',
  },
  {
    id: 'industrial',
    category: 'Industrial Plant',
    icon: Factory,
    title: 'Industrial Plant & Equipment Supply',
    text: 'Import and supply of industrial plant machinery, spare parts, and operational inputs tailored for factories, commercial projects, and institutional facilities.',
    image: '/images/cargo-logistics.jpg',
  },
];

export const AUDIENCES = [
  { icon: Building2, title: 'Government Institutions', text: 'Dependable, compliant supply for procurement officers.' },
  { icon: PackageCheck, title: 'Private Companies', text: 'Inputs and goods for manufacturers, distributors and commercial buyers.' },
  { icon: Store, title: 'Wholesalers', text: 'Consistent stock and competitive trade terms for bulk purchasers.' },
  { icon: HandHeart, title: 'NGOs', text: 'Agricultural and project supplies for humanitarian and development organizations.' },
];
