import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';

export function ProjectsPage() {
  const { projects: fallbackProjects } = useSite();
  const [projects, setProjects] = useState(fallbackProjects || []);

  useEffect(() => {
    apiRequest('/api/public/projects')
      .then((res) => {
        if (res.projects?.length) setProjects(res.projects);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">FARMS & SUPPLY PROGRAMMES</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">Projects & Partnerships</h1>
        <div className="mt-10 grid gap-7 md:grid-cols-3">
          {projects.map((p) => (
            <div key={p._id || p.slug} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
              <div className="aspect-[16/10] bg-royal-50">
                <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-6">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-royal-700">
                  {p.tag}
                </span>
                <h2 className="mt-3 text-xl font-bold text-navy-900">{p.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{p.summary}</p>
                <div className="mt-4 flex justify-between text-xs font-semibold text-royal-600">
                  <span>{p.location}</span>
                  <span>{p.impactMetric}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function NewsPage() {
  const [posts, setPosts] = useState([
    {
      _id: 'n1',
      title: '2026 Hass Avocado Harvest Window Opens [Sample]',
      category: 'Harvest Announcement',
      excerpt: 'Early maturity testing confirms 23%+ dry matter across our partner highland orchards.',
      imageUrl: '/images/product-avocado.jpg',
    },
    {
      _id: 'n2',
      title: 'Packhouse Cold-Room Calibration Completed [Sample]',
      category: 'Operations',
      excerpt: 'Annual thermal mapping completed ahead of peak European & Gulf green bean demand.',
      imageUrl: '/images/packhouse-coldchain.jpg',
    },
  ]);

  useEffect(() => {
    apiRequest('/api/public/news')
      .then((res) => {
        if (res.posts?.length) setPosts(res.posts);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">NEWS & HARVEST UPDATES</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">Company Updates</h1>
        <div className="mt-10 grid gap-7 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post._id} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
              {post.imageUrl && (
                <img src={post.imageUrl} alt={post.title} className="aspect-[16/9] w-full object-cover" />
              )}
              <div className="p-6">
                <span className="text-xs font-bold uppercase tracking-wider text-royal-600">{post.category}</span>
                <h2 className="mt-2 text-xl font-bold text-navy-900">{post.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GalleryPage() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState([
    {
      _id: 'g1',
      title: 'Highland Orchard Cultivation [Sample]',
      category: 'farm',
      imageUrl: '/images/hero-farm.jpg',
    },
    {
      _id: 'g2',
      title: 'Export Grading & Carton Packing [Sample]',
      category: 'packhouse',
      imageUrl: '/images/packhouse-coldchain.jpg',
    },
    {
      _id: 'g3',
      title: 'Reefer & Air Pallet Loading [Sample]',
      category: 'shipment',
      imageUrl: '/images/cargo-logistics.jpg',
    },
    {
      _id: 'g4',
      title: 'Outgrower Field Agronomy [Sample]',
      category: 'farm',
      imageUrl: '/images/outgrower-farmers.jpg',
    },
    {
      _id: 'g5',
      title: 'Export Hass Avocado Inspection [Sample]',
      category: 'quality',
      imageUrl: '/images/product-avocado.jpg',
    },
    {
      _id: 'g6',
      title: 'Fine Green Beans Punnet Line [Sample]',
      category: 'packhouse',
      imageUrl: '/images/product-green-beans.jpg',
    },
  ]);

  useEffect(() => {
    apiRequest('/api/public/gallery')
      .then((res) => {
        if (res.items?.length) setItems(res.items);
      })
      .catch(() => {});
  }, []);

  const visible = filter === 'all' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">GALLERY</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">
          Farms, Packhouses & Shipments
        </h1>
        <div className="mt-6 flex flex-wrap gap-2">
          {['all', 'farm', 'packhouse', 'shipment', 'quality'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                filter === cat
                  ? 'bg-royal-600 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:border-royal-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <div key={item._id} className="overflow-hidden rounded-3xl bg-white shadow-card">
              <img src={item.imageUrl} alt={item.title} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-royal-600">{item.category}</span>
                <p className="mt-1 text-sm font-bold text-navy-900">{item.title}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LegalPage() {
  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-card sm:p-12">
        <span className="pill-badge">LEGAL & COMPLIANCE</span>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-900">Privacy Policy & Terms of Trade</h1>
        <div className="mt-6 space-y-6 text-sm leading-relaxed text-slate-600">
          <section>
            <h2 className="text-lg font-bold text-navy-900">1. Privacy Policy (Placeholder)</h2>
            <p className="mt-2">
              Information submitted through Request for Quote (RFQ), Contact, and Career application forms is used
              strictly for commercial communication and recruitment evaluation.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold text-navy-900">2. Terms of Export Inquiry</h2>
            <p className="mt-2">
              All product specifications, seasonal windows, and Incoterm quotations are subject to formal Proforma
              Invoice confirmation and phytosanitary clearance.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
