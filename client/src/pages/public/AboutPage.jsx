import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Compass,
  Globe2,
  HeartHandshake,
  Leaf,
  MapPin,
  Scale,
  ShieldCheck,
  Sprout,
  Target,
  ThermometerSnowflake,
  Users,
} from 'lucide-react';
import { verifiedFigures } from '../../utils/figures.js';
import { useSite } from '../../context/SiteContext.jsx';
import { CONTAINER, CtaBand, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const DIFFERENTIATORS = [
  {
    icon: Sprout,
    title: 'Direct Farm-Gate Sourcing',
    desc: 'We buy from partner cooperatives and outgrowers we know by name, not through layers of brokers, so quality and volume are agreed before planting.',
  },
  {
    icon: ThermometerSnowflake,
    title: 'Cold Chain from Hour One',
    desc: 'Field-heat removal, hydro-cooling and refrigerated transport begin within hours of harvest to protect shelf life at destination.',
  },
  {
    icon: ShieldCheck,
    title: 'Traceable Lots',
    desc: 'Every carton carries a lot code linking it to farm, harvest date and grading shift, ready for retailer audits and recall procedures.',
  },
  {
    icon: Scale,
    title: 'Transparent Trade Terms',
    desc: 'Clear specifications, FOB / CFR / CIF quotations and documented payment terms (LC, CAD or TT) agreed up front.',
  },
];

const REGIONS = [
  { name: 'Sidama & Jimma Highlands', crops: 'Hass avocado, specialty Arabica coffee', altitude: '1,700 – 2,200 m' },
  { name: 'Central Rift Valley', crops: 'Fine green beans, onions, vegetables', altitude: '1,500 – 1,700 m' },
  { name: 'Arba Minch & Upper Awash', crops: 'Mango, papaya, banana', altitude: '1,000 – 1,300 m' },
  { name: 'Bishoftu / Debre Zeit', crops: 'Culinary herbs, flowers, vegetables', altitude: '1,900 m' },
];

const MARKETS = [
  { region: 'Gulf Cooperation Council', detail: 'UAE, Saudi Arabia, Qatar, Kuwait, Oman — chilled air freight and reefer sea routes.' },
  { region: 'European Union & UK', detail: 'Retail and wholesale programmes aligned with GlobalG.A.P. and MRL requirements.' },
  { region: 'East Africa & Horn', detail: 'Regional wholesale supply of onions, pulses and staples by road and sea.' },
  { region: 'Asia', detail: 'Green coffee, pulses and spices in containerised dry cargo.' },
];

const SUSTAINABILITY = [
  'Fair, pre-agreed farm-gate pricing and prompt payment to smallholders',
  'Good Agricultural Practice (GAP) training and safe pesticide handling',
  'Drip irrigation and water-efficient production on partner farms',
  'Recyclable, right-sized export cartons and reduced packaging waste',
  'Women and youth employment in packhouse and field operations',
  'Grading rejects redirected to local markets and processors',
];

export default function AboutPage() {
  const { settings } = useSite();
  const about = settings?.about || {};
  const figures = settings?.keyFigures || [];
  const companyName = (settings?.companyName || 'Kasha Trading').replace(/\s*\[Placeholder\]/i, '');

  return (
    <div className="bg-page">
      <PageHero
        badge="About Our Company"
        title="Connecting Ethiopian growers to"
        accent="global markets"
        crumb="About Us"
        subtitle={about.story}
        image="/images/outgrower-farmers.jpg"
        stats={verifiedFigures(figures).slice(0, 4)}
      />

      {/* Story */}
      <section className="py-20">
        <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2`}>
          <div>
            <SectionHeading eyebrow="Who We Are" title={`${companyName}: a farm-to-port trading partner`} />
            <div className="text-justify-prose mt-6 space-y-4 text-base leading-relaxed text-slate-600">
              <p>
                {companyName} is an Ethiopian agricultural trading company that sources, grades, packs and exports fresh
                produce and commodities for wholesale, retail and food-service buyers abroad. We also import agricultural
                inputs and packaging, and run contracted supply programmes for regional distributors.
              </p>
              <p>
                Ethiopia&apos;s range of altitudes — from the warm Rift Valley floor to cool highlands above 2,000 m — lets
                us offer a long, staggered harvest calendar. Our role is to turn that natural advantage into consistent,
                specification-matched shipments that buyers can plan around.
              </p>
              <p>
                Our agronomy, packhouse and logistics teams work side by side with partner cooperatives so that harvest
                maturity, handling hygiene and shipping schedules are coordinated from the field to the destination port.
              </p>
            </div>
            <Link to="/services" className="btn-primary mt-8">
              Explore Our Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="/images/hero-farm.jpg" alt="Ethiopian farmland" className="h-full w-full rounded-3xl object-cover shadow-card" />
            <div className="grid gap-4">
              <img src="/images/packhouse-coldchain.jpg" alt="Export packhouse" className="aspect-square w-full rounded-3xl object-cover shadow-card" />
              <img src="/images/cargo-logistics.jpg" alt="Air cargo loading" className="aspect-square w-full rounded-3xl object-cover shadow-card" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="bg-slate-50/70 py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="What Drives Us" title="Mission, vision and values" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <Target className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Our Mission</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{about.mission}</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <Compass className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Our Vision</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{about.vision}</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <HeartHandshake className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Core Values</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {(about.values || []).map((val) => (
                  <li key={val} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-royal-600" />
                    {val}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Why Buyers Work With Us"
            title="What makes us different"
            intro="International buyers need more than good produce. They need predictable volumes, documented quality and a partner who answers the phone."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {DIFFERENTIATORS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:border-royal-200 hover:shadow-soft">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sourcing regions + markets */}
      <section className="bg-navy-900 py-20 text-white">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-2`}>
          <div>
            <SectionHeading dark eyebrow="Where We Source" title="Ethiopian growing regions" />
            <div className="mt-8 space-y-4">
              {REGIONS.map((r) => (
                <div key={r.name} className="flex gap-4 rounded-2xl border border-navy-700 bg-navy-800/70 p-5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                  <div>
                    <div className="font-bold">{r.name}</div>
                    <div className="mt-1 text-sm text-slate-300">{r.crops}</div>
                    <div className="mt-1 text-xs font-semibold text-cyan-400">Altitude ≈ {r.altitude}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionHeading dark eyebrow="Where We Ship" title="Destination markets" />
            <div className="mt-8 space-y-4">
              {MARKETS.map((m) => (
                <div key={m.region} className="flex gap-4 rounded-2xl border border-navy-700 bg-navy-800/70 p-5">
                  <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-400" />
                  <div>
                    <div className="font-bold">{m.region}</div>
                    <div className="mt-1 text-sm text-slate-300">{m.detail}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">Market list is indicative [Placeholder] — confirm via Admin Settings.</p>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Our Journey" title="Milestones" intro="Placeholder milestones — replace with verified dates in the Admin Dashboard." />
          <ol className="relative mt-12 grid gap-8 md:grid-cols-3">
            <div className="absolute left-0 right-0 top-6 hidden h-0.5 bg-royal-100 md:block" />
            {(about.milestones || []).map((m) => (
              <li key={m.year + m.title} className="relative">
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-royal-600 text-white shadow-pill">
                  <Award className="h-5 w-5" />
                </div>
                <div className="mt-5 text-sm font-extrabold text-royal-600">{m.year}</div>
                <h3 className="mt-1 text-lg font-bold text-navy-900">{m.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Sustainability */}
      <section className="bg-slate-50/70 py-20">
        <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-12`}>
          <img
            src="/images/outgrower-farmers.jpg"
            alt="Smallholder farmers with an agronomist"
            className="aspect-[4/3] w-full rounded-[calc(2rem*var(--radius-scale))] object-cover shadow-card lg:col-span-5"
          />
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Responsible Sourcing"
              title="Growing with our farming communities"
              intro="Our supply is only as strong as the farms behind it. These commitments guide how we work with growers and the environment."
            />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {SUSTAINABILITY.map((s) => (
                <li key={s} className="flex items-start gap-3 rounded-2xl bg-white p-4 text-sm font-medium text-slate-700 shadow-card">
                  <Leaf className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Our People" title="Leadership team [Placeholder]" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {(about.leadership || []).map((leader, idx) => (
              <div key={idx} className="rounded-3xl border border-slate-100 bg-white p-7 shadow-card">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{leader.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">{leader.role}</p>
                <p className="mt-2 text-sm text-slate-600">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
