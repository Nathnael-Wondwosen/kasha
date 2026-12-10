import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Factory,
  Globe2,
  Handshake,
  MapPin,
  Plane,
  Scale,
  Ship,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  ThermometerSnowflake,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { Reveal } from './Motion.jsx';
import { SectionHeading } from './PageBlocks.jsx';

/* ------------------------------------------------------------------ */
/* Marquee: destination markets & produce                              */
/* ------------------------------------------------------------------ */

const MARQUEE_ITEMS = [
  'United Arab Emirates',
  'Saudi Arabia',
  'Netherlands',
  'Germany',
  'United Kingdom',
  'Qatar',
  'Djibouti',
  'Belgium',
  'China',
  'Kuwait',
  'Japan',
  'Oman',
];

export function MarketMarquee() {
  const row = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <section className="relative border-b border-slate-100 bg-white py-7" aria-label="Destination markets">
      <div className="page-container flex flex-col items-center gap-5 lg:flex-row lg:gap-10">
        <p className="shrink-0 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-400 lg:text-left">
          Supplying buyers across
          <span className="block text-navy-900">GCC · Europe · Asia · Africa</span>
        </p>
        <div className="mask-fade-x relative w-full overflow-hidden">
          <ul className="animate-marquee pause-on-hover flex w-max items-center gap-10">
            {row.map((name, i) => (
              <li
                key={`${name}-${i}`}
                aria-hidden={i >= MARQUEE_ITEMS.length}
                className="flex shrink-0 items-center gap-10 whitespace-nowrap text-lg font-extrabold tracking-tight text-slate-300 transition-colors hover:text-navy-900"
              >
                {name}
                <Globe2 className="h-4 w-4 text-royal-300" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who we are                                                          */
/* ------------------------------------------------------------------ */

const INTRO_POINTS = [
  'Direct partnerships with highland and Rift Valley growers',
  'Own grading, cold-room and packing operations',
  'Air freight via Addis Ababa, sea freight via Djibouti',
  'Full export documentation handled in-house',
];

export function AboutIntro({ companyName }) {
  return (
    <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
      <div className="bg-dot-pattern absolute -left-10 top-10 h-72 w-72 opacity-70 [mask-image:radial-gradient(circle,black,transparent_70%)]" />
      <div className="page-container relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal variant="left" className="relative">
          <div className="grid grid-cols-5 gap-4">
            <div className="group col-span-3 overflow-hidden rounded-[2rem] shadow-lift">
              <img
                src="/images/outgrower-farmers.jpg"
                alt="Farmers with an agronomist in the field"
                className="aspect-[3/4] h-full w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 grid gap-4 pt-10">
              <div className="group overflow-hidden rounded-[2rem] shadow-card">
                <img
                  src="/images/packhouse-coldchain.jpg"
                  alt="Export packhouse grading line"
                  className="aspect-square w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="group overflow-hidden rounded-[2rem] shadow-card">
                <img
                  src="/images/cargo-logistics.jpg"
                  alt="Export cargo ready for loading"
                  className="aspect-square w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="animate-float absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/95 px-5 py-4 shadow-lift backdrop-blur sm:left-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-royal-600 to-cyan-500 text-white shadow-glow">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-navy-900">Farm to Port</div>
              <div className="text-xs text-slate-500">One accountable team</div>
            </div>
          </div>
          <div className="animate-float-delayed absolute -top-5 right-2 hidden items-center gap-2 rounded-full bg-navy-950 px-4 py-2 text-xs font-bold text-white shadow-lift sm:flex">
            <MapPin className="h-3.5 w-3.5 text-cyan-300" /> Addis Ababa · Djibouti
          </div>
        </Reveal>

        <Reveal variant="right" delay={120}>
          <span className="eyebrow">Who we are</span>
          <h2 className="mt-3 text-3xl font-extrabold leading-[1.12] tracking-tight text-navy-900 sm:text-4xl lg:text-[2.75rem]">
            Ethiopian produce, delivered to <span className="text-gradient-royal">international standards</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-[17px]">
            {companyName} sources, grades, packs and exports fresh produce and agricultural commodities from Ethiopia
            for wholesale, retail and food-service buyers abroad. We work directly with growers, so quality and
            volume are agreed before harvest — not discovered on arrival.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {INTRO_POINTS.map((p) => (
              <li
                key={p}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm font-medium text-slate-700 transition hover:border-royal-100 hover:bg-royal-50/50"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/about" className="btn-primary group">
              More About Us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/quality" className="btn-outline">
              Our Quality Process
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* What we do (services)                                               */
/* ------------------------------------------------------------------ */

export function ServicesShowcase({ services = [], icons = {}, badge, title, subtitle }) {
  return (
    <section className="bg-slate-50/70 py-20 sm:py-24">
      <div className="page-container">
        <SectionHeading
          eyebrow={badge}
          title={title}
          intro={subtitle}
          action={
            <Link to="/services" className="link-arrow shrink-0">
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {services.slice(0, 4).map((srv, i) => {
            const Icon = icons[srv.category] || Truck;
            return (
              <Reveal key={srv._id || srv.slug} delay={i * 100}>
                <Link
                  to="/services"
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-royal-200 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    {srv.imageUrl && (
                      <img
                        src={srv.imageUrl}
                        alt=""
                        className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
                    <span className="absolute right-4 top-4 font-mono text-xs font-bold text-white/80">0{i + 1}</span>
                  </div>
                  <div className="relative flex flex-1 flex-col p-6 pt-9">
                    <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-royal-600 shadow-soft ring-1 ring-slate-100 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="text-lg font-extrabold text-navy-900">{srv.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{srv.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-royal-600">
                      View details
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose us                                                       */
/* ------------------------------------------------------------------ */

const REASONS = [
  {
    icon: Handshake,
    title: 'Direct grower network',
    desc: 'No layers of brokers. We know the farms, agree specifications before planting and pay growers fairly.',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Cold chain from hour one',
    desc: 'Field heat removed within hours of harvest and temperature logged all the way to the aircraft or reefer.',
  },
  {
    icon: ShieldCheck,
    title: 'Traceable, documented quality',
    desc: 'Every carton carries a lot code. Quality reports and logger data travel with your shipping documents.',
  },
  {
    icon: Scale,
    title: 'Clear, flexible trade terms',
    desc: 'FOB, CFR or CIF quotations with LC, CAD or TT payment, all agreed in writing before production.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="page-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Why choose us"
              title="A supplier you can plan around"
              intro="International buyers need more than good produce. They need predictable volumes, consistent grading and a partner who answers the phone."
            />
            <Reveal delay={150} className="mt-8 overflow-hidden rounded-3xl">
              <div className="relative">
                <img src="/images/product-avocado.jpg" alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent" />
                <Link
                  to="/about"
                  className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-white/95 px-4 py-3 text-sm font-bold text-navy-900 backdrop-blur transition hover:bg-white"
                >
                  Learn how we work <ArrowRight className="h-4 w-4 text-royal-600" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {REASONS.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 100} className={i % 2 === 1 ? 'sm:mt-10' : ''}>
              <div className="card-lift group relative h-full overflow-hidden p-8">
                <span aria-hidden="true" className="pointer-events-none absolute right-6 top-5 select-none text-6xl font-extrabold leading-none tracking-tighter text-slate-100 transition-colors duration-500 group-hover:text-royal-100">
                  0{i + 1}
                </span>
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white group-hover:shadow-glow">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-navy-900">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">{desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Global reach                                                        */
/* ------------------------------------------------------------------ */

const MARKETS = [
  { region: 'Middle East & GCC', places: 'UAE · Saudi Arabia · Qatar · Kuwait · Oman', x: 66, y: 38 },
  { region: 'Europe & UK', places: 'Netherlands · Germany · Belgium · United Kingdom', x: 28, y: 16 },
  { region: 'East Africa & Horn', places: 'Djibouti · Somalia · Kenya · Sudan', x: 64, y: 84 },
  { region: 'Asia', places: 'China · India · Japan · South Korea', x: 88, y: 22 },
];

const ORIGIN = { x: 44, y: 64 }; // Ethiopia, in % of the map box

const ROUTES = [
  { icon: Plane, title: 'Chilled air freight', detail: 'Addis Ababa Bole cargo terminal', note: 'Typically 6 – 12 h to GCC / EU' },
  { icon: Ship, title: 'Reefer sea freight', detail: 'By road to Djibouti Port', note: '20ft / 40ft reefer containers' },
  { icon: Truck, title: 'Regional road freight', detail: 'East Africa & Horn corridors', note: 'Chilled and dry trucks' },
];

export function GlobalReach() {
  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
      <div className="page-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="Global reach"
            title="From Ethiopia to your port"
            intro="We match the route to the product: shelf life, order volume and landed-cost target decide whether it flies, sails or drives."
          />
          <div className="mt-9 space-y-4">
            {ROUTES.map(({ icon: Icon, title, detail, note }, i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="group flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all duration-300 hover:translate-x-1 hover:border-royal-200 hover:shadow-soft">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-cyan-300 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-navy-900">{title}</div>
                    <div className="text-sm text-slate-600">{detail}</div>
                    <div className="mt-1 text-xs font-bold text-royal-600">{note}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal variant="zoom" delay={100} className="lg:col-span-7">
          <div className="relative isolate h-full overflow-hidden rounded-[2.25rem] bg-navy-950 p-7 text-white shadow-lift sm:p-10">
            <div className="bg-grid-pattern absolute inset-0 -z-10 opacity-70" />
            <div className="absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-royal-600/30 blur-[100px]" />
            <div className="absolute -bottom-24 -left-10 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-[100px]" />

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
              <Globe2 className="h-4 w-4" /> Destination markets
            </div>

            {/* Route map: arcs from Ethiopia to each market region */}
            <div className="relative mt-6 hidden aspect-[2/1] w-full sm:block" aria-hidden="true">
              <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
                <defs>
                  <linearGradient id="arc" x1="0" x2="1">
                    <stop offset="0%" stopColor="#A3E635" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                {MARKETS.map((m) => {
                  const x1 = ORIGIN.x;
                  const y1 = ORIGIN.y / 2;
                  const x2 = m.x;
                  const y2 = m.y / 2;
                  const cx = (x1 + x2) / 2;
                  const cy = Math.min(y1, y2) - 10;
                  return (
                    <path
                      key={m.region}
                      d={`M${x1},${y1} Q${cx},${cy} ${x2},${y2}`}
                      fill="none"
                      stroke="url(#arc)"
                      strokeWidth="1.5"
                      strokeDasharray="4 5"
                      vectorEffect="non-scaling-stroke"
                      className="route-arc"
                    />
                  );
                })}
              </svg>
              {MARKETS.map((m) => (
                <span
                  key={m.region}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                >
                  <span className="block h-3 w-3 rounded-full bg-cyan-300 ring-4 ring-cyan-300/20" />
                  <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold backdrop-blur">
                    {m.region}
                  </span>
                </span>
              ))}
              <span className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${ORIGIN.x}%`, top: `${ORIGIN.y}%` }}>
                <span className="animate-pulse-ring block h-4 w-4 rounded-full bg-leaf-400" />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-leaf-400 px-2.5 py-1 text-[10px] font-extrabold text-navy-950">
                  Ethiopia
                </span>
              </span>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {MARKETS.map((m) => (
                <div
                  key={m.region}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition hover:border-cyan-300/40 hover:bg-white/[0.08]"
                >
                  <div className="font-bold">{m.region}</div>
                  <div className="mt-1.5 text-sm leading-relaxed text-slate-300">{m.places}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <p className="max-w-sm text-sm text-slate-300">
                Shipping somewhere else? Tell us your destination and we&apos;ll quote the best route.
              </p>
              <Link
                to="/services#logistics"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-navy-900 transition hover:-translate-y-0.5 hover:bg-cyan-50"
              >
                Shipping options <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who we serve                                                        */
/* ------------------------------------------------------------------ */

const BUYERS = [
  { icon: Building2, title: 'Importers & Wholesalers', desc: 'Full-container and weekly air programmes at agreed specifications and prices.' },
  { icon: ShoppingBasket, title: 'Supermarket Chains', desc: 'Retail-ready packing, private label cartons and consistent sizing for shelf.' },
  { icon: UtensilsCrossed, title: 'Food Service & Hotels', desc: 'Mixed pallets of fresh vegetables, fruit and herbs on short lead times.' },
  { icon: Factory, title: 'Processors & Roasters', desc: 'Green coffee, pulses and processing-grade produce in bulk volumes.' },
];

export function WhoWeServe({ onQuote }) {
  return (
    <section className="bg-slate-50/70 py-20 sm:py-24">
      <div className="page-container">
        <SectionHeading
          eyebrow="Who we serve"
          title="Built for professional buyers"
          intro="Whatever your channel, we tailor packing, volume and shipping cadence to how you sell."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {BUYERS.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-transparent hover:shadow-lift">
                <div className="absolute inset-0 -z-0 bg-gradient-to-br from-navy-900 to-navy-950 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 transition-colors duration-500 group-hover:bg-white/10 group-hover:text-cyan-300">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 text-lg font-extrabold text-navy-900 transition-colors duration-500 group-hover:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 transition-colors duration-500 group-hover:text-slate-300">
                    {desc}
                  </p>
                  <button
                    type="button"
                    onClick={() => onQuote?.()}
                    className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-bold text-royal-600 transition-colors duration-500 group-hover:text-cyan-300"
                  >
                    Get a quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
