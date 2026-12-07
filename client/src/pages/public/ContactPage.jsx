import { useState } from 'react';
import { Briefcase, CheckCircle2, Clock, FileText, Mail, MapPin, MessageCircle, Phone, Send, ShoppingCart, Sprout } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { apiRequest } from '../../services/api.js';
import { CONTAINER, FaqList, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const DEPARTMENTS = [
  { icon: ShoppingCart, title: 'Export Sales', desc: 'Quotes, samples and supply programmes' },
  { icon: FileText, title: 'Logistics & Documents', desc: 'Bookings, shipping and paperwork' },
  { icon: Sprout, title: 'Grower Partnerships', desc: 'Outgrower and cooperative enquiries' },
  { icon: Briefcase, title: 'Careers & HR', desc: 'Jobs, internships and applications' },
];

const INQUIRY_TIPS = [
  'Product name and variety',
  'Grade, size and packaging preference',
  'Volume per shipment and frequency',
  'Destination port or airport',
  'Preferred Incoterm (FOB, CFR, CIF…)',
  'Target delivery dates or season',
];

const CONTACT_FAQS = [
  { q: 'How quickly will I get a reply?', a: 'Our export desk aims to reply within one business day. Urgent shipping questions are best sent via WhatsApp.' },
  { q: 'Can I visit your packhouse or partner farms?', a: 'Yes. Buyer visits are welcome with advance notice. We can help with itinerary planning and local transport.' },
  { q: 'Is there a faster way to get a price?', a: 'Use the Request a Quote button at the top of any page. It collects all the details our team needs in one step.' },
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
    <div className="bg-white">
      <PageHero
        badge="Contact Export Desk"
        title="Get in"
        accent="touch"
        crumb="Contact"
        subtitle="Reach our export team by form, WhatsApp, Telegram or phone. We usually reply within one business day."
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
                  <div className="text-xs font-bold uppercase text-slate-500">Head Office</div>
                  <div className="text-sm font-semibold text-navy-900">{contacts.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 text-royal-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">Phone</div>
                  <div className="text-sm font-semibold text-navy-900">{contacts.phone}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 text-royal-600" />
                <div>
                  <div className="text-xs font-bold uppercase text-slate-500">Email</div>
                  <div className="text-sm font-semibold text-navy-900">{contacts.email}</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`https://wa.me/${String(contacts.whatsapp || '').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-royal-600 px-4 py-2 text-xs font-bold text-white hover:bg-royal-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={`https://t.me/${String(contacts.telegram || '').replace('@', '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-royal-600 px-4 py-2 text-xs font-bold text-white hover:bg-royal-700"
                >
                  <Send className="h-4 w-4" />
                  Telegram
                </a>
              </div>
            </div>

            <div className="rounded-3xl bg-navy-900 p-7 text-white">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
                <Clock className="h-4 w-4" /> Office Hours (EAT, UTC+3)
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-slate-300">Monday – Friday</dt><dd className="font-semibold">8:30 – 17:30</dd></div>
                <div className="flex justify-between"><dt className="text-slate-300">Saturday</dt><dd className="font-semibold">9:00 – 13:00</dd></div>
                <div className="flex justify-between"><dt className="text-slate-300">Sunday</dt><dd className="font-semibold">Closed</dd></div>
              </dl>
              <p className="mt-4 text-xs text-slate-400">During peak harvest, WhatsApp is monitored outside office hours. [Placeholder]</p>
            </div>

            <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-royal-200 bg-royal-50/50 p-6 text-center text-sm text-royal-600">
              <div>
                <MapPin className="mx-auto h-7 w-7 text-royal-600" />
                <p className="mt-2 font-semibold">Interactive Office & Packhouse Map [Placeholder]</p>
                <p className="text-xs text-slate-500">Add Google Maps embed URL in Admin → Settings</p>
              </div>
            </div>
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
              eyebrow="Faster Quotes"
              title="What to include in your inquiry"
              intro="The more detail you share, the faster and more accurate our quotation will be."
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
