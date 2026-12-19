import { Clock, Info, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

/*
 * The slim contact strip above the navigation (Admin → Settings → Top bar).
 * Address, phone, email and WhatsApp items follow the contact details unless the admin types their own text.
 * Keep types and limits in sync with cleanTopBar in server/src/routes/admin.js.
 */
export const TOP_BAR_TYPES = {
  address: { label: 'Address', icon: MapPin, contact: 'address' },
  phone: { label: 'Phone', icon: Phone, contact: 'phone' },
  email: { label: 'Email', icon: Mail, contact: 'email' },
  whatsapp: { label: 'WhatsApp', icon: MessageCircle, contact: 'whatsapp' },
  hours: { label: 'Working hours', icon: Clock },
  note: { label: 'Short note', icon: Info },
};
export const TOP_BAR_MAX_ITEMS = 6;
export const TOP_BAR_MAX_TEXT = 120;

export const DEFAULT_TOP_BAR = {
  enabled: true,
  items: [
    { type: 'address', text: '', side: 'left' },
    { type: 'phone', text: '', side: 'right' },
    { type: 'email', text: '', side: 'right' },
  ],
};

const clean = (s = '') => String(s).replace(/\s*\[(placeholder|sample)\]/gi, '').trim();
const digits = (s = '') => String(s).replace(/[^\d+]/g, '');

function hrefFor(type, text) {
  if (type === 'phone') return `tel:${digits(text)}`;
  if (type === 'email') return `mailto:${text}`;
  if (type === 'whatsapp') return `https://wa.me/${digits(text).replace(/^\+/, '')}`;
  if (type === 'address') return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}`;
  return null;
}

/** Settings → what to render: { enabled, left, right }, with empty items dropped. */
export function resolveTopBar(topBar, contacts = {}) {
  const bar = topBar && Array.isArray(topBar.items) ? topBar : DEFAULT_TOP_BAR;
  const items = bar.items
    .filter((it) => TOP_BAR_TYPES[it.type])
    .map((it) => {
      const def = TOP_BAR_TYPES[it.type];
      const text = clean(it.text) || (def.contact ? clean(contacts[def.contact]) : '');
      return { ...it, text, label: def.label, icon: def.icon, href: text ? hrefFor(it.type, text) : null };
    })
    .filter((it) => it.text);
  return {
    enabled: bar.enabled !== false && items.length > 0,
    left: items.filter((it) => it.side !== 'right'),
    right: items.filter((it) => it.side === 'right'),
  };
}
