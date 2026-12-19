import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  FileText,
  Plane,
  Ship,
  Sprout,
  Store,
  Tag,
  Truck,
  Warehouse,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useOrder } from '../../utils/useOrder.js';
import ExportTimeline from '../../components/ExportTimeline.jsx';
import { CONTAINER, CtaBand, FaqList, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const SERVICE_ICONS = { export: Plane, import_sourcing: Boxes, wholesale: Store, production: Sprout };

const SERVICE_DETAILS = {
  export: 'Ideal for importers, wholesalers and retail category managers looking for a reliable Ethiopian origin supplier.',
  import_sourcing: 'For processors and farms that need certified inputs, packaging and commodities brought into Ethiopia.',
  wholesale: 'For distributors and supermarket chains that need weekly volume at a stable, pre-agreed price.',
  production: 'For buyers who want dedicated acreage and full visibility of how their produce is grown.',
};

const LOGISTICS = [
  {
    icon: Plane,
    title: 'Chilled Air Freight',
    desc: 'Perishables such as green beans, herbs and soft fruit move through Addis Ababa Bole International Airport cargo terminal on scheduled flights.',
    points: ['Pre-cooled pallets', 'Temperature loggers per pallet', 'Typical transit 6–12 h to GCC / EU'],
  },
  {
    icon: Ship,
    title: 'Reefer Sea Freight',
    desc: 'Avocados, onions and other robust produce travel by road to Djibouti Port and on in 40ft reefer containers.',
    points: ['Controlled atmosphere on request', 'Container pre-trip inspection', 'Lower cost per kg for volume'],
  },
  {
    icon: Truck,
    title: 'Regional Road Freight',
    desc: 'Refrigerated and dry trucks serving East African and Horn markets for staples and wholesale lines.',
    points: ['Cross-border clearance', 'Consolidated loads', 'Door delivery options'],
  },
];

const INCOTERMS = [
  { term: 'EXW / FCA', meaning: 'Goods handed over at our packhouse or airport; buyer arranges the main carriage.' },
  { term: 'FOB', meaning: 'We deliver onto the vessel at Djibouti, cleared for export. Buyer pays sea freight and insurance.' },
  { term: 'CFR / CPT', meaning: 'We also pay main carriage to the destination port or airport. Risk passes at loading.' },
  { term: 'CIF / CIP', meaning: 'As CFR / CPT, plus we arrange cargo insurance in the buyer’s favour.' },
];

const DOCUMENTS = [
  'Commercial invoice & packing list',
  'Phytosanitary certificate',
  'Certificate of origin',
  'Air waybill / bill of lading',
  'Temperature log & quality report',
  'Pre-shipment inspection (on request)',
];

const VALUE_ADDS = [
  { icon: Tag, title: 'Private Label Packing', desc: 'Your brand, carton print, PLU stickers and barcodes applied in our packhouse.' },
  { icon: Warehouse, title: 'Cold Storage', desc: 'Short-term chilled holding to consolidate loads and match flight schedules.' },
  { icon: FileText, title: 'Market Compliance', desc: 'Support with MRL, labelling and import requirements for your destination market.' },
];

const FAQS = [
  {
    q: 'What is your minimum order quantity?',
    a: 'It depends on the product and transport mode. Air freight orders typically start from 500 kg – 2 MT, while sea freight is quoted per 20ft or 40ft container. Each product page lists its indicative MOQ.',
  },
  {
    q: 'Can I get samples before placing an order?',
    a: 'Yes. We can send samples by courier for dry goods such as coffee and pulses, and arrange trial pallets for fresh produce. Sample and freight costs are usually credited against the first order.',
  },
  {
    q: 'Which payment terms do you accept?',
    a: 'We commonly work with Letter of Credit (LC), Cash Against Documents (CAD) and advance Telegraphic Transfer (TT). Terms are agreed in the proforma invoice before production.',
  },
  {
    q: 'How do you guarantee quality on arrival?',
    a: 'Every lot is graded against the agreed specification, photographed and temperature-logged before dispatch. You receive the quality report and logger data with the shipping documents.',
  },
];

export default function ServicesPage() {
  const { services } = useSite();
  const openRfq = useOrder();

  return (
    <div className="bg-page">
      <PageHero
        badge="Our Services"
        title="Export, import and"
        accent="agricultural supply"
        crumb="Services"
        subtitle="Integrated sourcing, cold-chain packing, wholesale distribution and trade execution, handled by one accountable team from farm to destination."
        image="/images/cargo-logistics.jpg"
      >
        <button type="button" onClick={() => openRfq()} className="btn-primary">
          Order Products <ArrowRight className="h-4 w-4" />
        </button>
        <a href="#logistics" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
          Shipping Options
        </a>
      </PageHero>

      {/* Core services, alternating rows */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="What We Do" title="Four ways we work with buyers" />
          <div className="mt-12 space-y-16">
            {(services || []).map((srv, idx) => {
              const Icon = SERVICE_ICONS[srv.category] || Truck;
              return (
                <div key={srv._id || srv.slug} className="grid items-center gap-10 lg:grid-cols-2">
                  <div className={`overflow-hidden rounded-[calc(2rem*var(--radius-scale))] shadow-card ${idx % 2 ? 'lg:order-2' : ''}`}>
                    {srv.imageUrl && (
                      <img src={srv.imageUrl} alt={srv.title} className="aspect-[16/10] w-full object-cover" loading="lazy" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="text-xs font-extrabold tracking-widest text-royal-600">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-[1.75rem] text-navy-900">{srv.title}</h3>
                    <p className="text-justify-prose mt-3 text-base leading-relaxed text-slate-600">{srv.summary}</p>
                    {SERVICE_DETAILS[srv.category] && (
                      <p className="mt-3 text-sm italic text-slate-500">{SERVICE_DETAILS[srv.category]}</p>
                    )}
                    <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                      {(srv.highlights || []).map((h) => (
                        <li key={h} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-royal-600" />
                          {h}
                        </li>
                      ))}
                    </ul>
                    <button type="button" onClick={() => openRfq()} className="btn-primary mt-7">
                      Inquire About This Service <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Logistics */}
      <section id="logistics" className="scroll-mt-24 bg-slate-50/70 py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Logistics"
            title="Air, sea and road: matched to your product"
            intro="We choose the route by product shelf life, order volume and landed-cost target, and manage bookings, documents and temperature control throughout."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {LOGISTICS.map(({ icon: Icon, title, desc, points }) => (
              <div key={title} className="flex flex-col rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-cyan-400">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-navy-900">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5">
                  {points.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-royal-600" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-slate-500">Transit times are indicative and vary by airline, routing and season.</p>
        </div>
      </section>

      {/* Process */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="How It Works" title="From inquiry to delivery in five steps" />
          <div className="mt-10">
            <ExportTimeline />
          </div>
        </div>
      </section>

      {/* Trade terms + documents */}
      <section className="bg-navy-900 py-20 text-white">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <SectionHeading dark eyebrow="Trade Terms" title="Incoterms we quote" />
            <div className="mt-8 overflow-hidden rounded-3xl border border-navy-700">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-navy-700">
                  {INCOTERMS.map((i) => (
                    <tr key={i.term} className="bg-navy-800/60">
                      <th className="w-32 px-6 py-4 font-extrabold text-cyan-400">{i.term}</th>
                      <td className="px-6 py-4 text-slate-300">{i.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="lg:col-span-5">
            <SectionHeading dark eyebrow="Paperwork" title="Documents we prepare" />
            <ul className="mt-8 space-y-3">
              {DOCUMENTS.map((d) => (
                <li key={d} className="flex items-center gap-3 rounded-2xl border border-navy-700 bg-navy-800/60 px-5 py-3.5 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-cyan-400" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Value adds */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Value-Added Services" title="More than shipping boxes" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {VALUE_ADDS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
                <Icon className="h-7 w-7 text-royal-600" />
                <h3 className="mt-4 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50/70 py-20">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="FAQ" title="Common buyer questions" intro="Can’t find your answer? Our export desk is happy to help." />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
