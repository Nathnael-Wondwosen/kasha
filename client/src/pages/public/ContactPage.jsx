import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { apiRequest } from '../../services/api.js';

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
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">CONTACT EXPORT DESK</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">Get in Touch</h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Reach our export team by form, WhatsApp, Telegram, or phone.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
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
    </div>
  );
}
