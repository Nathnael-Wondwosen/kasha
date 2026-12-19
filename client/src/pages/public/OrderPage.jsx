import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { CONTAINER, PageHero } from '../../components/PageBlocks.jsx';
import { DIVISIONS } from '../../data/company.js';

const ORGANIZATION_TYPES = ['Government', 'Private Company', 'Wholesale', 'NGO', 'Other'];
const input = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none';

function Field({ label, required, wide, children }) {
  return (
    <label className={`block text-xs font-semibold text-slate-700 ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      {required && ' *'}
      {children}
    </label>
  );
}

export default function OrderPage() {
  const [params] = useSearchParams();
  const initial = () => ({
    company: '',
    buyerName: '',
    organizationType: '',
    email: '',
    phone: '',
    category: DIVISIONS.find((d) => d.id === params.get('category'))?.category || '',
    productName: params.get('product') ? `${params.get('product')} - quantity: ` : '',
    destination: '',
    notes: '',
    website: '',
  });
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const bind = (key) => ({ name: key, value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })), className: input });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      setResult(await apiRequest('/api/public/quotes', { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-page">
      <PageHero title="Order" accent="Products" crumb="Order Products" subtitle="Submit an order or request a quote. Fields marked * are required." image="/images/cargo-logistics.jpg" />

      <section className="bg-slate-50/70 py-16">
        <div className={CONTAINER}>
          <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-10">
            {result ? (
              <div className="py-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-12 w-12 text-royal-600" />
                <p className="mt-4 text-lg font-bold text-navy-900">{result.message}</p>
                {result.referenceCode && <p className="mt-3 text-sm text-slate-600">Reference: {result.referenceCode}</p>}
                <button type="button" className="btn-outline mt-7" onClick={() => { setForm(initial()); setResult(null); }}>
                  Submit another request
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
                {/* Spam trap: people never see or fill this field. */}
                <input type="text" {...bind('website')} className="hidden" tabIndex={-1} autoComplete="off" />
                {error && <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 sm:col-span-2">{error}</div>}

                <Field label="Organization / Company Name" required><input required maxLength={160} {...bind('company')} /></Field>
                <Field label="Contact Person Name" required><input required maxLength={120} {...bind('buyerName')} /></Field>
                <Field label="Organization Type">
                  <select {...bind('organizationType')}>
                    <option value="">Select…</option>
                    {ORGANIZATION_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Category">
                  <select {...bind('category')}>
                    <option value="">Select…</option>
                    {DIVISIONS.map((d) => <option key={d.id}>{d.category}</option>)}
                  </select>
                </Field>
                <Field label="Email Address" required><input required type="email" maxLength={160} {...bind('email')} /></Field>
                <Field label="Phone Number" required><input required type="tel" maxLength={40} {...bind('phone')} /></Field>
                <Field label="Specific Product(s) & Quantity / Unit" required wide><textarea required rows={4} maxLength={2000} {...bind('productName')} /></Field>
                <Field label="Delivery Location & Preferred Timeline" wide><textarea rows={2} maxLength={500} {...bind('destination')} /></Field>
                <Field label="Additional Notes / Specifications" wide><textarea rows={4} maxLength={4000} {...bind('notes')} /></Field>

                <div className="sm:col-span-2">
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting…' : 'Submit Order Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
