import { ClipboardCheck, FileSignature, MessageSquareText, PackageCheck, Ship } from 'lucide-react';
import { Reveal } from './Motion.jsx';

const STEPS = [
  {
    step: '01',
    title: 'Inquiry & Specs',
    desc: 'Buyer submits product, volume, Incoterm, and destination port via RFQ.',
    icon: MessageSquareText,
  },
  {
    step: '02',
    title: 'Sample & Inspection',
    desc: 'Pre-shipment quality specs, dry-matter/Brix checks, and sample dispatch.',
    icon: ClipboardCheck,
  },
  {
    step: '03',
    title: 'Contract & LC/TT',
    desc: 'Proforma invoice, agreed Incoterm (FOB/CIF), and payment terms locked.',
    icon: FileSignature,
  },
  {
    step: '04',
    title: 'Cold-Chain Packing',
    desc: 'Hydro-cooling, optical grading, export cartons, and phytosanitary clearance.',
    icon: PackageCheck,
  },
  {
    step: '05',
    title: 'Air / Sea Shipping',
    desc: 'Chilled dispatch via Bole Cargo or Djibouti Reefer with live tracking.',
    icon: Ship,
  },
];

export default function ExportTimeline() {
  return (
    <ol className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
      {/* Connector line through the step nodes (desktop) */}
      <span
        aria-hidden="true"
        className="absolute left-[10%] right-[10%] top-7 hidden h-[2px] bg-gradient-to-r from-royal-200 via-cyan-300 to-leaf-300 lg:block"
      />
      {STEPS.map((item, i) => {
        const Icon = item.icon;
        return (
          <Reveal as="li" key={item.step} delay={i * 110} className="group relative flex flex-col lg:items-center lg:text-center">
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-royal-600 shadow-soft ring-1 ring-slate-200 transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white group-hover:ring-transparent">
              <Icon className="h-6 w-6" />
              <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-[10px] font-extrabold text-white ring-2 ring-white">
                {i + 1}
              </span>
            </div>
            <div className="mt-5 flex-1 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 group-hover:border-royal-200 group-hover:shadow-soft">
              <span className="text-[11px] font-extrabold tracking-[0.2em] text-royal-600">STEP {item.step}</span>
              <h4 className="mt-2 text-base font-bold text-navy-900">{item.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          </Reveal>
        );
      })}
    </ol>
  );
}
