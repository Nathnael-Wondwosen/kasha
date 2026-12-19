import { useState } from 'react';
import { Briefcase, CheckCircle2, Clock, Factory, Mail, MapPin, MessageCircle, Phone, Send, ShoppingCart, Sprout } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { apiRequest } from '../../services/api.js';
import { CONTAINER, FaqList, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const DEPARTMENTS = [
  { icon: ShoppingCart, title: 'Orders & Quotes', desc: 'Product orders and order inquiries' },
  { icon: Sprout, title: 'Agricultural Products', desc: 'Import and export of commodities' },
  { icon: Factory, title: 'Industrial Plant', desc: 'Machinery, spare parts and inputs' },
  { icon: Briefcase, title: 'Partnerships', desc: 'Suppliers and institutional partners' },
];

const INQUIRY_TIPS = [
  'Organization name and type',
  'Product names',
  'Quantity and unit',
  'Specifications',
  'Delivery location',
  'Preferred timeline',
];

const CONTACT_FAQS = [
  { q: 'How quickly will I get a reply?', a: 'Our team reviews order requests and responds within 1 business day.' },
  { q: 'Who do you supply?', a: 'Government institutions, private companies, wholesalers and NGOs.' },
  { q: 'How do I place an order?', a: 'Use the Order Products page. It collects the details our team needs in one step.' },
];

export default function ContactPage() {
  const { settings } = useSite();
  const contacts = settings?.contacts || {};

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await apiRequest('/api/public/contact', { method: 'POST', body: form });
      setSent(true);
      setForm({ name: '', email: '', phone: '', company: '', subject: '', message: '', website: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-page">
      <PageHero
        badge="Contact Us"
        title="Get in"
        accent="touch"
        crumb="Contact"
        subtitle="Send us a message or reach us by email."
        image="/images/cargo-logistics.jpg"
      />

      {/* Department quick links */}
      <section className="border-b border-slate-100 bg-slate-50/70 py-10">
        <div className={`${CONTAINER} grid gap-5 sm:grid-cols-2 lg:grid-cols-4`}>
          {DEPARTMENTS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-bold text-navy-900">{title}</div>
                <div className="mt-0.5 text-xs text-slate-500">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-16">
      <div className={CONTAINER}>
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Info + Map Placeholder */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 text-royal-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">Address</div>
                  <div className="text-sm font-semibold text-navy-900">{contacts.address}</div>
                </div>
              </div>
              {contacts.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-5 w-5 text-royal-600" />
                  <div>
                    <div className="text-xs font-bold uppercase text-slate-500">Phone</div>
                    <div className="text-sm font-semibold text-navy-900">{contacts.phone}</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 text-royal-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">Email</div>
                  <div className="text-sm font-semibold text-navy-900">{contacts.email}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {contacts.whatsapp && (
                <a
                  href={`https://wa.me/${String(contacts.whatsapp || '').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-btn px-4 py-2 text-xs font-bold text-btn-text hover:bg-btn-hover"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                )}
                {contacts.telegram && (
                <a
                  href={`https://t.me/${String(contacts.telegram || '').replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-btn px-4 py-2 text-xs font-bold text-btn-text hover:bg-btn-hover"
                >
                  <Send className="h-4 w-4" />
                  Telegram
                </a>
                )}
              </div>
            </div>

            {contacts.hours && (
              <div className="rounded-3xl bg-navy-900 p-7 text-white">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
                  <Clock className="h-4 w-4" /> Business Hours
                </div>
                <p className="mt-4 whitespace-pre-line text-sm">{contacts.hours}</p>
              </div>
            )}

            {contacts.mapEmbedUrl?.startsWith('https://') && (
              <iframe title="Map of our location" src={contacts.mapEmbedUrl} className="h-56 w-full rounded-3xl border border-slate-200" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            )}
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-slate-100 bg-white p-7 shadow-card lg:col-span-7 sm:p-9">
            {sent ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-royal-600" />
                <h2 className="mt-4 text-2xl font-bold text-navy-900">Message Sent</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Thank you for contacting us. Our team will respond shortly.
                </p>
                <button type="button" onClick={() => setSent(false)} className="btn-outline mt-6">
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="hidden"
                  tabIndex={-1}
                />
                {error && (
                  <div className="sm:col-span-2 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</div>
                )}
                <div>
                  <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">Company</label>
                  <input
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Subject *</label>
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700">Message *</label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 pt-2">
                  <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                    {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
      </section>

      {/* What to include */}
      <section className="bg-slate-50/70 py-20">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Faster Replies"
              title="What to include in your inquiry"
              intro="The more detail you share, the faster and more accurate our reply will be."
            />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {INQUIRY_TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-3 rounded-2xl bg-white p-5 text-sm font-medium text-slate-700 shadow-card">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="FAQ" title="Before you contact us" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={CONTACT_FAQS} />
          </div>
        </div>
      </section>
    </div>
  );
}
