import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Mountain, Package, Plane, Search, Sun, Truck, Users, X } from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { useOrder } from '../../utils/useOrder.js';
import ProductCard from '../../components/ProductCard.jsx';
import SeasonalCalendar from '../../components/SeasonalCalendar.jsx';
import { CONTAINER, CtaBand, FaqList, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const ORIGIN_ADVANTAGES = [
  { icon: Mountain, title: 'Altitude Diversity', desc: 'Farms from 1,000 m to over 2,200 m stagger harvests, extending supply windows across the year.' },
  { icon: Sun, title: 'Equatorial Sunlight', desc: 'Consistent day length and strong sunlight support colour, flavour and steady yields.' },
  { icon: Plane, title: 'Hub Air Connectivity', desc: 'Addis Ababa is a major African air-cargo hub with direct flights to the Gulf, Europe and Asia.' },
  { icon: Users, title: 'Smallholder Expertise', desc: 'Generations of farming knowledge, strengthened by modern agronomy and GAP training.' },
];

const ORDERING_INFO = [
  {
    icon: Package,
    title: 'Packaging',
    points: ['Ventilated export cartons (2 – 10 kg)', 'Mesh bags for onions (10 – 25 kg)', 'Jute + GrainPro for coffee (60 kg)', 'Private-label printing on request'],
  },
  {
    icon: Truck,
    title: 'Volumes',
    points: ['Air freight from 500 kg – 2 MT', 'Sea freight per 20ft / 40ft container', 'Weekly programmes for regular buyers', 'Mixed-product pallets possible by air'],
  },
  {
    icon: CalendarClock,
    title: 'Lead Times',
    points: ['Fresh air shipments: 3 – 7 days from order', 'Reefer sea shipments: 2 – 3 weeks to load', 'Programme bookings: 4 – 8 weeks ahead', 'Samples: about 1 week'],
  },
];

const PRODUCT_FAQS = [
  { q: 'Can you supply to my exact specification?', a: 'Yes. We grade to size, weight, colour and maturity specifications agreed in the contract, and share a spec sheet before the first shipment.' },
  { q: 'Do you offer organic products?', a: 'Selected lines can be sourced from certified organic farms on request. Availability depends on season and volume.' },
  { q: 'How are fresh products kept cold in transit?', a: 'Produce is pre-cooled before loading, shipped in temperature-controlled containers or chilled air cargo, and monitored with data loggers.' },
  { q: 'What do the seasonal calendar colours mean?', a: 'Highlighted months show the typical export window for each product. Exact dates vary with rainfall and altitude each year.' },
];

const CATEGORIES = [
  { id: 'all', label: 'All Commodities' },
  { id: 'fruits', label: 'Fresh Fruits' },
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'coffee_pulses', label: 'Coffee & Pulses' },
  { id: 'herbs_spices', label: 'Herbs & Spices' },
  { id: 'industrial', label: 'Industrial Plant' },
];

export default function ProductsPage() {
  const { featuredProducts } = useSite();
  const openRfq = useOrder();
  const [params] = useSearchParams();
  const [products, setProducts] = useState(featuredProducts || []);
  const [category, setCategory] = useState(params.get('category') === 'industrial' ? 'industrial' : 'all');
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
      (p.origin || '').toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="bg-page">
      <PageHero
        badge="Export Catalogue"
        title="Ethiopian fresh produce"
        accent="and commodities"
        crumb="Products"
        subtitle="Browse export-grade fruits, vegetables, coffee and culinary herbs with packaging, MOQ and seasonal windows."
        image="/images/product-avocado.jpg"
        stats={[
          { label: 'Product lines', value: String(products.length) },
          { label: 'Categories', value: String(CATEGORIES.length - 1) },
          { label: 'Incoterms', value: 'FOB / CIF' },
        ]}
      />

      <section className="bg-slate-50/70 py-16">
      <div className={CONTAINER}>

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

        {filtered.length === 0 && (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No products match your search. Try another category, or{' '}
            <button type="button" onClick={() => openRfq()} className="font-semibold text-royal-600 underline">
              ask us to source it
            </button>
            .
          </div>
        )}
      </div>
      </section>

      {/* Seasonal Calendar */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SeasonalCalendar products={products} onSelectProduct={(p) => openRfq(p)} />
        </div>
      </section>

      {/* Why Ethiopian origin */}
      <section className="bg-navy-900 py-20 text-white">
        <div className={CONTAINER}>
          <SectionHeading
            dark
            eyebrow="Why Ethiopian Origin"
            title="Natural advantages buyers can plan around"
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {ORIGIN_ADVANTAGES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-3xl border border-navy-700 bg-navy-800/70 p-7">
                <Icon className="h-7 w-7 text-cyan-400" />
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ordering info */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Ordering Information" title="Packaging, volumes and lead times" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ORDERING_INFO.map(({ icon: Icon, title, points }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-navy-900">{title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50/70 py-20">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="FAQ" title="Product questions" intro="Specifications, samples and custom requests." />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={PRODUCT_FAQS} />
          </div>
        </div>
      </section>

      <CtaBand title="Can’t find what you need?" text="We source additional Ethiopian fruits, vegetables, pulses, oilseeds and spices on request. Send us your specification." />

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
                Order This Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
