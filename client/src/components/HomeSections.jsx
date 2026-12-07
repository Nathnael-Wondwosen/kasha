import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Factory,
  Globe2,
  Handshake,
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

function Heading({ eyebrow, title, intro, dark = false, action }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <span className={`text-xs font-bold uppercase tracking-widest ${dark ? 'text-cyan-400' : 'text-royal-600'}`}>
          {eyebrow}
        </span>
        <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${dark ? 'text-white' : 'text-navy-900'}`}>
          {title}
        </h2>
        {intro && <p className={`mt-3 text-base ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{intro}</p>}
      </div>
      {action}
    </div>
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
    <section className="bg-white py-20">
      <div className="page-container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          <div className="grid grid-cols-5 gap-4">
            <img
              src="/images/outgrower-farmers.jpg"
              alt="Farmers with an agronomist in the field"
              className="col-span-3 aspect-[3/4] w-full rounded-3xl object-cover shadow-card"
              loading="lazy"
            />
            <div className="col-span-2 grid gap-4">
              <img
                src="/images/packhouse-coldchain.jpg"
                alt="Export packhouse grading line"
                className="aspect-square w-full rounded-3xl object-cover shadow-card"
                loading="lazy"
              />
              <img
                src="/images/cargo-logistics.jpg"
                alt="Export cargo ready for loading"
                className="aspect-square w-full rounded-3xl object-cover shadow-card"
                loading="lazy"
              />
            </div>
          </div>
          <div className="absolute -bottom-6 left-6 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-soft">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-600 text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-navy-900">Farm to Port</div>
              <div className="text-xs text-slate-500">One accountable team</div>
            </div>
          </div>
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-royal-600">WHO WE ARE</span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Ethiopian produce, delivered to international standards
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600">
            {companyName} sources, grades, packs and exports fresh produce and agricultural commodities from Ethiopia
            for wholesale, retail and food-service buyers abroad. We work directly with growers, so quality and
            volume are agreed before harvest — not discovered on arrival.
          </p>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {INTRO_POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-sm font-medium text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link to="/about" className="btn-primary">
              More About Us <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/quality" className="btn-outline">
              Our Quality Process
            </Link>
          </div>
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
    <section className="bg-white py-20">
      <div className="page-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Heading
            eyebrow="WHY CHOOSE US"
            title="A supplier you can plan around"
            intro="International buyers need more than good produce. They need predictable volumes, consistent grading and a partner who answers the phone."
          />
          <Link to="/about" className="mt-8 inline-flex items-center gap-1.5 text-sm font-bold text-royal-600 hover:text-royal-700">
            Learn how we work <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {REASONS.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={title}
              className="group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:border-royal-200 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 transition group-hover:bg-royal-600 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-3xl font-extrabold text-slate-100">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
            </div>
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
  { region: 'Middle East & GCC', places: 'UAE · Saudi Arabia · Qatar · Kuwait · Oman' },
  { region: 'Europe & UK', places: 'Netherlands · Germany · Belgium · United Kingdom' },
  { region: 'East Africa & Horn', places: 'Djibouti · Somalia · Kenya · Sudan' },
  { region: 'Asia', places: 'China · India · Japan · South Korea' },
];

const ROUTES = [
  { icon: Plane, title: 'Chilled air freight', detail: 'Addis Ababa Bole cargo terminal', note: 'Typically 6 – 12 h to GCC / EU' },
  { icon: Ship, title: 'Reefer sea freight', detail: 'By road to Djibouti Port', note: '20ft / 40ft reefer containers' },
  { icon: Truck, title: 'Regional road freight', detail: 'East Africa & Horn corridors', note: 'Chilled and dry trucks' },
];

export function GlobalReach() {
  return (
    <section className="relative overflow-hidden bg-white py-20">
      <div className="page-container grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Heading
            eyebrow="GLOBAL REACH"
            title="From Ethiopia to your port"
            intro="We match the route to the product: shelf life, order volume and landed-cost target decide whether it flies, sails or drives."
          />
          <div className="mt-8 space-y-4">
            {ROUTES.map(({ icon: Icon, title, detail, note }) => (
              <div key={title} className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-bold text-navy-900">{title}</div>
                  <div className="text-sm text-slate-600">{detail}</div>
                  <div className="mt-0.5 text-xs font-semibold text-royal-600">{note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative h-full overflow-hidden rounded-[2rem] bg-navy-900 p-8 text-white sm:p-10">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-royal-600/30 blur-3xl" />
            <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
                <Globe2 className="h-4 w-4" /> Destination markets [Placeholder]
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {MARKETS.map((m) => (
                  <div key={m.region} className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                    <div className="text-lg font-bold">{m.region}</div>
                    <div className="mt-2 text-sm leading-relaxed text-slate-300">{m.places}</div>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="max-w-sm text-sm text-slate-300">
                  Shipping somewhere else? Tell us your destination and we&apos;ll quote the best route.
                </p>
                <Link
                  to="/services#logistics"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-navy-900 transition hover:bg-royal-50"
                >
                  Shipping options <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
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
    <section className="bg-slate-50/70 py-20">
      <div className="page-container">
        <Heading
          eyebrow="WHO WE SERVE"
          title="Built for professional buyers"
          intro="Whatever your channel, we tailor packing, volume and shipping cadence to how you sell."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {BUYERS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
              <Icon className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
              <button
                type="button"
                onClick={() => onQuote?.()}
                className="mt-5 inline-flex items-center gap-1.5 self-start text-xs font-bold text-royal-600 hover:text-royal-700"
              >
                Get a quote <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
