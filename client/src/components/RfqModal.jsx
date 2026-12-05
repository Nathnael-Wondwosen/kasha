import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { useI18n } from '../context/I18nContext.jsx';
import { apiRequest } from '../services/api.js';

const INCOTERMS = ['FOB', 'CIF', 'CFR', 'EXW', 'DAP'];

export default function RfqModal() {
  const { rfqOpen, closeRfq, rfqProduct, featuredProducts } = useSite();
  const { t } = useI18n();

  const [form, setForm] = useState({
    buyerName: '',
    company: '',
    email: '',
    phone: '',
    productName: '',
    quantity: 10,
    unit: 'MT',
    destination: '',
    incoterm: 'FOB',
    targetDate: '',
    notes: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (rfqOpen) {
      setResult(null);
      setError('');
      setForm((prev) => ({
        ...prev,
        productName: rfqProduct?.name || prev.productName || featuredProducts?.[0]?.name || 'Hass Avocado',
      }));
    }
  }, [rfqOpen, rfqProduct, featuredProducts]);

  if (!rfqOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await apiRequest('/api/public/quotes', {
        method: 'POST',
        body: {
          ...form,
          productId: rfqProduct?._id?.startsWith('sample-') ? undefined : rfqProduct?._id,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={closeRfq}
          className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {result ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-royal-50 text-royal-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-2xl font-bold text-navy-900">Quote Request Received</h3>
            <p className="mt-2 text-sm text-slate-600">{result.message}</p>
            {result.referenceCode && (
              <div className="mt-5 inline-block rounded-xl bg-royal-50 px-4 py-2 text-sm font-bold text-royal-700">
                Reference: {result.referenceCode}
              </div>
            )}
            <div className="mt-7">
              <button type="button" onClick={closeRfq} className="btn-primary">
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <span className="pill-badge">B2B EXPORT DESK</span>
            <h2 className="mt-3 text-2xl font-extrabold text-navy-900">{t.rfq.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{t.rfq.subtitle}</p>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                name="website"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.buyerName} *</label>
                <input
                  required
                  value={form.buyerName}
                  onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.company} *</label>
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.email} *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.phone}</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+971 / +44 / +251..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">{t.rfq.product} *</label>
                <select
                  value={form.productName}
                  onChange={(e) => setForm({ ...form, productName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                >
                  {(featuredProducts || []).map((p) => (
                    <option key={p._id} value={p.name}>
                      {p.name} ({p.origin})
                    </option>
                  ))}
                  <option value="Custom / Multi-Product Assortment">Custom / Multi-Product Assortment</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700">{t.rfq.quantity} *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700">{t.rfq.unit}</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                  >
                    <option value="MT">Metric Tons (MT)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="containers">Containers</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.incoterm}</label>
                <select
                  value={form.incoterm}
                  onChange={(e) => setForm({ ...form, incoterm: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                >
                  {INCOTERMS.map((term) => (
                    <option key={term} value={term}>
                      {term}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.destination} *</label>
                <input
                  required
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  placeholder="e.g., Jebel Ali, Dubai / Rotterdam"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700">{t.rfq.targetDate}</label>
                <input
                  type="date"
                  value={form.targetDate}
                  onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700">{t.rfq.notes}</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Carton weight, private label, air vs sea freight..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-royal-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button type="button" onClick={closeRfq} className="btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? t.rfq.submitting : t.rfq.submit}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
