import {
  CheckCircle2,
  ClipboardList,
  Droplets,
  FlaskConical,
  Microscope,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Sprout,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { CONTAINER, CtaBand, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const PILLARS = [
  {
    icon: ThermometerSnowflake,
    title: 'Cold-Chain Discipline',
    desc: 'Pre-cooling and hydro-cooling within hours of harvest, with continuous thermal logging from packhouse to airport or port.',
  },
  {
    icon: Microscope,
    title: 'Grading & MRL Testing',
    desc: 'Size calibration, Brix / dry-matter checks and phytosanitary inspection before export clearance.',
  },
  {
    icon: ShieldCheck,
    title: 'Lot Traceability',
    desc: 'Every export carton carries farm or cooperative lot codes so buyers can trace produce back to its harvest date.',
  },
];

const PACKHOUSE_FLOW = [
  { icon: Sprout, title: 'Harvest at Maturity', desc: 'Picked at the right maturity index in the cool morning hours.' },
  { icon: Truck, title: 'Field Collection', desc: 'Shaded crates and fast transport to limit field heat.' },
  { icon: Droplets, title: 'Wash & Hydro-Cool', desc: 'Potable-water wash and rapid cooling to target pulp temperature.' },
  { icon: ClipboardList, title: 'Sort & Grade', desc: 'Defects removed; sized and graded to buyer specification.' },
  { icon: PackageCheck, title: 'Pack & Label', desc: 'Ventilated export cartons with lot code and product label.' },
  { icon: ThermometerSnowflake, title: 'Cold Store & Dispatch', desc: 'Held at set temperature, loaded with data loggers.' },
];

const SPECS = [
  { product: 'Hass Avocado', temp: '5 – 7 °C', check: 'Dry matter ≥ 23%', shelf: '28 – 35 days' },
  { product: 'Fine Green Beans', temp: '4 – 6 °C', check: 'Diameter 6 – 9 mm, straight', shelf: '10 – 14 days' },
  { product: 'Mango', temp: '10 – 12 °C', check: 'Brix & firmness, hot-water treated', shelf: '18 – 24 days' },
  { product: 'Fresh Herbs', temp: '2 – 4 °C', check: 'Colour, aroma, no yellowing', shelf: '10 – 12 days' },
  { product: 'Dry Onion', temp: '10 – 15 °C', check: 'Cured, bulb diameter graded', shelf: '60 – 90 days' },
  { product: 'Green Coffee', temp: 'Ambient, dry', check: 'Moisture ≤ 12%, defect count', shelf: '12 months' },
];

const LAB_CHECKS = [
  'Pesticide residue (MRL) screening against destination-market limits',
  'Dry matter and Brix sampling for ripeness consistency',
  'Pulp temperature probes at intake and before loading',
  'Visual defect, bruise and decay inspection per lot',
  'Carton weight and count verification',
  'Water quality checks for wash and hydro-cooling lines',
];

export default function QualityPage() {
  const { settings } = useSite();
  const certifications = settings?.certifications || [];

  return (
    <div className="bg-white">
      <PageHero
        badge="Quality & Cold Chain"
        title="Farm-to-port food safety"
        accent="and grading"
        crumb="Quality"
        subtitle="Strict post-harvest handling and compliance workflows built for international retail and wholesale buyers."
        image="/images/packhouse-coldchain.jpg"
        stats={[
          { label: 'Field to cold room', value: '< 2 h' },
          { label: 'Cold-chain range', value: '2 – 15 °C' },
          { label: 'Lots traced', value: '100%' },
          { label: 'Compliance [Sample]', value: '99.2%' },
        ]}
      />

      {/* Pillars */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Our Quality Pillars" title="Three things we never compromise on" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packhouse flow */}
      <section className="bg-slate-50/70 py-20">
        <div className={CONTAINER}>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="Inside the Packhouse"
                title="Controlled from intake to reefer"
                intro="Produce is received, washed, hydro-cooled, graded and packed into ventilated export cartons, with every step recorded against its lot code."
              />
              <img
                src="/images/packhouse-coldchain.jpg"
                alt="Temperature-controlled export packhouse"
                className="mt-8 aspect-[4/3] w-full rounded-[2rem] object-cover shadow-card"
              />
            </div>
            <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {PACKHOUSE_FLOW.map(({ icon: Icon, title, desc }, i) => (
                <li key={title} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-extrabold tracking-widest text-royal-600">STEP {i + 1}</span>
                  </div>
                  <h3 className="mt-4 font-bold text-navy-900">{title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Spec table */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Handling Specifications"
            title="Storage and quality targets by product"
            intro="Indicative values. Final specifications are confirmed per contract and buyer requirements."
          />
          <div className="mt-10 overflow-x-auto rounded-3xl border border-slate-200/80 shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-navy-900 text-xs uppercase tracking-wider text-cyan-400">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Storage Temp</th>
                  <th className="px-6 py-4">Key Quality Check</th>
                  <th className="px-6 py-4">Shelf Life</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {SPECS.map((s) => (
                  <tr key={s.product} className="hover:bg-royal-50/40">
                    <td className="px-6 py-4 font-bold text-navy-900">{s.product}</td>
                    <td className="px-6 py-4 text-slate-700">{s.temp}</td>
                    <td className="px-6 py-4 text-slate-700">{s.check}</td>
                    <td className="px-6 py-4 text-slate-700">{s.shelf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Lab checks + traceability */}
      <section className="bg-slate-50/70 py-20">
        <div className={`${CONTAINER} grid gap-8 lg:grid-cols-2`}>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-card sm:p-10">
            <FlaskConical className="h-8 w-8 text-royal-600" />
            <h2 className="mt-5 text-2xl font-extrabold text-navy-900">Testing & inspection</h2>
            <ul className="mt-6 space-y-3">
              {LAB_CHECKS.map((c) => (
                <li key={c} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[2rem] bg-navy-900 p-8 text-white sm:p-10">
            <QrCode className="h-8 w-8 text-cyan-400" />
            <h2 className="mt-5 text-2xl font-extrabold">How lot traceability works</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Each carton label carries a lot code. Ask us for any code and we can tell you:
            </p>
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                ['Farm / cooperative', 'Where it was grown'],
                ['Harvest date', 'When it was picked'],
                ['Packing shift', 'Who graded & packed it'],
                ['Shipment', 'Flight or container number'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-navy-700 bg-navy-800/70 p-4">
                  <dt className="text-xs font-bold uppercase tracking-wider text-cyan-400">{k}</dt>
                  <dd className="mt-1 text-sm text-slate-200">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Certifications & Licences"
            title="Standards we work to [Placeholder]"
            intro="Official certificate numbers and PDFs can be updated in the Admin Dashboard once verified."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c, idx) => (
              <div key={idx} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
                <ShieldCheck className="h-7 w-7 text-royal-600" />
                <div className="mt-4 text-lg font-bold text-navy-900">{c.name}</div>
                <div className="mt-1 font-mono text-xs text-royal-600">{c.code}</div>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                  <CheckCircle2 className="h-3.5 w-3.5 text-royal-600" />
                  {c.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Need a specification sheet?" text="Request product specifications, sample quality reports or audit documents from our quality team." />
    </div>
  );
}
