import { ClipboardCheck, FileSignature, MessageSquareText, PackageCheck, Ship } from 'lucide-react';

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
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {STEPS.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.step}
            className="group relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-royal-200 hover:shadow-soft"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600 transition-colors group-hover:bg-royal-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold tracking-widest text-royal-600">{item.step}</span>
            </div>
            <h4 className="mt-5 text-base font-bold text-navy-900">{item.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
          </div>
        );
      })}
    </div>
  );
}
