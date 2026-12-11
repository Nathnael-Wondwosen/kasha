import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Expand,
  Handshake,
  MapPin,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import { useSite } from '../../context/SiteContext.jsx';
import { FALLBACK_GALLERY } from '../../data/fallbackData.js';
import { CONTAINER, CtaBand, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

const PARTNERSHIP_MODELS = [
  {
    icon: Sprout,
    title: 'Outgrower Programmes',
    desc: 'We provide seedlings, agronomy training and a guaranteed buyer. Farmers provide land and labour, and we agree price before planting.',
  },
  {
    icon: Handshake,
    title: 'Buyer-Dedicated Supply',
    desc: 'International buyers reserve acreage or packhouse capacity for a season, with fixed specifications and weekly volumes.',
  },
  {
    icon: BarChart3,
    title: 'Infrastructure Co-Investment',
    desc: 'Joint investment in cold rooms, pack lines or irrigation where long-term volume commitments justify it.',
  },
];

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

  const [featured, ...rest] = projects;

  return (
    <div className="bg-page">
      <PageHero
        badge="Farms & Supply Programmes"
        title="Projects and"
        accent="partnerships"
        crumb="Projects"
        subtitle="Investments in packhouses, outgrower networks and export corridors that make our supply more reliable season after season."
        image="/images/hero-farm.jpg"
      />

      {featured && (
        <section className="py-20">
          <div className={CONTAINER}>
            <SectionHeading eyebrow="Featured Project" title={featured.title} />
            <div className="mt-10 grid overflow-hidden rounded-[calc(2rem*var(--radius-scale))] border border-slate-200/80 bg-white shadow-card lg:grid-cols-2">
              <img src={featured.imageUrl} alt={featured.title} className="aspect-[16/10] h-full w-full object-cover" />
              <div className="flex flex-col justify-center p-8 sm:p-12">
                <span className="w-fit rounded-full bg-royal-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-royal-700">
                  {featured.tag}
                </span>
                <p className="mt-5 text-base leading-relaxed text-slate-600">{featured.summary}</p>
                <dl className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> Location
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-navy-900">{featured.location}</dd>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                      <BarChart3 className="h-3.5 w-3.5" /> Impact
                    </dt>
                    <dd className="mt-1 text-sm font-bold text-navy-900">{featured.impactMetric}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className="bg-slate-50/70 py-20">
          <div className={CONTAINER}>
            <SectionHeading eyebrow="More Projects" title="Across the value chain" />
            <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {rest.map((p) => (
                <div key={p._id || p.slug} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft">
                  <img src={p.imageUrl} alt={p.title} className="aspect-[16/10] w-full object-cover" />
                  <div className="p-7">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-royal-700">{p.tag}</span>
                    <h3 className="mt-4 text-xl font-bold text-navy-900">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.summary}</p>
                    <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4 text-xs font-semibold">
                      <span className="flex items-center gap-1 text-slate-500">
                        <MapPin className="h-3.5 w-3.5" /> {p.location}
                      </span>
                      <span className="text-royal-600">{p.impactMetric}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Partner With Us"
            title="How we build supply together"
            intro="Whether you are a grower, buyer or investor, there is a partnership model that fits."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PARTNERSHIP_MODELS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-cyan-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Interested in a supply partnership?" text="Talk to us about dedicated acreage, seasonal programmes or co-investment in cold-chain capacity." />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery                                                             */
/* ------------------------------------------------------------------ */


export function GalleryPage() {
  const [filter, setFilter] = useState('all');
  const [items, setItems] = useState(FALLBACK_GALLERY);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    apiRequest('/api/public/gallery')
      .then((res) => {
        if (res.items?.length) setItems(res.items);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const cats = ['all', 'farm', 'packhouse', 'shipment', 'quality'];
  const visible = filter === 'all' ? items : items.filter((i) => i.category === filter);
  const count = (c) => (c === 'all' ? items.length : items.filter((i) => i.category === c).length);

  return (
    <div className="bg-page">
      <PageHero
        badge="Gallery"
        title="Farms, packhouses"
        accent="and shipments"
        crumb="Gallery"
        subtitle="A look at where our produce grows, how it is graded and packed, and how it leaves Ethiopia."
        image="/images/packhouse-coldchain.jpg"
      />

      <section className="py-16">
        <div className={CONTAINER}>
          <div className="flex flex-wrap gap-2">
            {cats.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  filter === cat ? 'bg-royal-600 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:border-royal-300'
                }`}
              >
                {cat} <span className="opacity-60">({count(cat)})</span>
              </button>
            ))}
          </div>

          <div className="mt-8 grid grid-flow-row-dense auto-rows-[220px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visible.map((item, i) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setLightbox(item)}
                className={`group relative overflow-hidden rounded-3xl bg-slate-100 text-left shadow-card ${
                  i % 5 === 0 ? 'sm:col-span-2 sm:row-span-2' : ''
                }`}
              >
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent opacity-90" />
                <Expand className="absolute right-4 top-4 h-5 w-5 text-white opacity-0 transition group-hover:opacity-100" />
                <div className="absolute bottom-0 p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">{item.category}</span>
                  <p className="mt-1 text-sm font-bold text-white">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <button type="button" aria-label="Close" className="absolute right-6 top-6 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
            <X className="h-6 w-6" />
          </button>
          <figure className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.imageUrl} alt={lightbox.title} className="max-h-[80vh] w-full rounded-2xl object-contain" />
            <figcaption className="mt-3 text-center text-sm font-semibold text-white">{lightbox.title}</figcaption>
          </figure>
        </div>
      )}

      <CtaBand title="Want to see our operations in person?" text="Buyers are welcome to visit partner farms and our packhouse. Contact us to arrange a tour." />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Legal                                                               */
/* ------------------------------------------------------------------ */

const LEGAL_SECTIONS = [
  {
    id: 'privacy',
    title: '1. Privacy Policy',
    body: [
      'Information submitted through Request for Quote (RFQ), Contact and Career application forms is used strictly for commercial communication and recruitment evaluation.',
      'We collect only what you provide: name, company, contact details, message content and, for job applications, your CV. We do not sell or rent personal data to third parties.',
      'Data may be shared with logistics, inspection or banking partners only where necessary to fulfil a trade you have requested.',
    ],
  },
  {
    id: 'retention',
    title: '2. Data Retention & Your Rights',
    body: [
      'Inquiry records are kept for as long as needed to manage the commercial relationship and meet legal record-keeping obligations. Unsuccessful job applications are deleted after a reasonable period.',
      'You may request access to, correction of, or deletion of your personal data at any time by contacting us.',
    ],
  },
  {
    id: 'terms',
    title: '3. Terms of Export Inquiry',
    body: [
      'All product specifications, seasonal windows and Incoterm quotations are subject to formal Proforma Invoice confirmation and phytosanitary clearance.',
      'Prices on quotations are valid for the period stated and may change with freight rates, exchange rates and harvest conditions.',
      'Product images and availability calendars on this website are indicative and do not form part of a contract.',
    ],
  },
  {
    id: 'payment',
    title: '4. Payment & Delivery',
    body: [
      'Payment terms (Letter of Credit, Cash Against Documents or Telegraphic Transfer) are agreed in writing for each order.',
      'Risk transfers according to the agreed Incoterm (ICC Incoterms® 2020). Claims for quality or quantity must be supported by an independent survey report and temperature-logger data.',
    ],
  },
  {
    id: 'cookies',
    title: '5. Cookies',
    body: [
      'This website uses only the browser storage necessary for language preference and admin sign-in. We do not use advertising cookies.',
    ],
  },
];

export function LegalPage() {
  const { settings } = useSite();
  const email = settings?.contacts?.email;

  return (
    <div className="bg-page">
      <PageHero
        badge="Legal & Compliance"
        title="Privacy policy and"
        accent="terms of trade"
        crumb="Legal"
        subtitle="How we handle your information and the terms that apply to inquiries and export orders. [Placeholder — review with legal counsel before publishing.]"
      />

      <section className="py-16">
        <div className={`${CONTAINER} grid gap-10 lg:grid-cols-12`}>
          <aside className="lg:col-span-3">
            <nav className="sticky top-28 rounded-3xl border border-slate-200/80 bg-slate-50/70 p-6">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">On this page</div>
              <ul className="mt-4 space-y-2 text-sm">
                {LEGAL_SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="font-medium text-slate-700 hover:text-royal-600">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <div className="space-y-6 lg:col-span-9">
            {LEGAL_SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
                <h2 className="text-xl font-bold text-navy-900">{s.title}</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
            <div className="flex items-start gap-4 rounded-3xl bg-navy-900 p-8 text-white">
              <Users className="h-6 w-6 shrink-0 text-cyan-400" />
              <div>
                <h2 className="text-lg font-bold">Questions about this policy?</h2>
                <p className="mt-1 text-sm text-slate-300">
                  Contact us at {email || 'our export desk'} or via the{' '}
                  <Link to="/contact" className="font-semibold text-cyan-400 underline">
                    contact page
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
