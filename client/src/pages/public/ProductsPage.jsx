import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import SeasonalCalendar from '../../components/SeasonalCalendar.jsx';

const CATEGORIES = [
  { id: 'all', label: 'All Commodities' },
  { id: 'fruits', label: 'Fresh Fruits' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'coffee_pulses', label: 'Coffee & Pulses' },
  { id: 'herbs_spices', label: 'Herbs & Spices' },
];

export default function ProductsPage() {
  const { featuredProducts, openRfq } = useSite();
  const [products, setProducts] = useState(featuredProducts || []);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiRequest('/api/public/products')
      .then((res) => {
        if (res.products?.length) setProducts(res.products);
      })
      .catch(() => {});
  }, []);

  const filtered = products.filter((p) => {
    const matchCat = category === 'all' || p.category === category;
    const matchQ =
      !query.trim() ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.origin.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">EXPORT CATALOGUE</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">
          Ethiopian Fresh Produce & Commodities
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Browse export-grade fruits, vegetables, coffee, and culinary herbs with packaging, MOQ, and seasonal windows.
        </p>

        {/* Filters */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === cat.id
                    ? 'bg-royal-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-royal-300'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search produce or origin..."
              className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-navy-700 focus:outline-none"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard
              key={product._id || product.slug}
              product={product}
              onQuote={(p) => openRfq(p)}
              onInspect={(p) => setSelected(p)}
            />
          ))}
        </div>

        {/* Seasonal Calendar */}
        <div className="mt-16">
          <SeasonalCalendar products={products} onSelectProduct={(p) => openRfq(p)} />
        </div>
      </div>

      {/* Product Specification Drawer / Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="pill-badge">{selected.grade}</span>
            <h2 className="mt-3 text-2xl font-extrabold text-navy-900">{selected.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{selected.shortDescription}</p>

            <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-100 p-4 text-xs">
              <div>
                <dt className="font-semibold text-slate-500">Origin</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.origin}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">HS Code</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.hsCode || 'TBD'}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Packaging</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.packaging}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Minimum Order</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.minOrder}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Storage Temp</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.storageTemp || 'Ambient / Chilled'}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">Shelf Life</dt>
                <dd className="mt-0.5 font-bold text-navy-900">{selected.shelfLife || 'Seasonal'}</dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setSelected(null)} className="btn-outline">
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const p = selected;
                  setSelected(null);
                  openRfq(p);
                }}
                className="btn-primary"
              >
                Request Quote for {selected.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
