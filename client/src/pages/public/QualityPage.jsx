import { ShieldCheck, ThermometerSnowflake, CheckCircle2, Microscope } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import ExportTimeline from '../../components/ExportTimeline.jsx';

export default function QualityPage() {
  const { settings } = useSite();
  const certifications = settings?.certifications || [];

  const pillars = [
    {
      icon: ThermometerSnowflake,
      title: 'Cold-Chain Discipline',
      desc: 'Pre-cooling and hydro-cooling within hours of harvest, with continuous thermal logging from packhouse to airport/port.',
    },
    {
      icon: Microscope,
      title: 'Grading & MRL Testing',
      desc: 'Size calibration, Brix/dry-matter checks, and phytosanitary inspection prior to export clearance.',
    },
    {
      icon: ShieldCheck,
      title: 'Lot Traceability',
      desc: 'Every export carton carries farm/cooperative lot codes so buyers can trace produce back to harvest date.',
    },
  ];

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">QUALITY & COLD CHAIN</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">
          Farm-to-Port Food Safety & Grading
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Strict post-harvest handling and compliance workflows built for international retail and wholesale buyers.
        </p>

        {/* Packhouse Banner */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
          <div className="grid items-center lg:grid-cols-12">
            <img
              src="/images/packhouse-coldchain.jpg"
              alt="Temperature-controlled export packhouse"
              className="aspect-[16/10] h-full w-full object-cover lg:col-span-7"
            />
            <div className="p-8 lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
                PACKHOUSE HYGIENE & GRADING
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-navy-900">Controlled from Intake to Reefer</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Produce is received, washed, hydro-cooled, optically graded, and packed into ventilated export cartons
                with full lot-code traceability.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map((p, i) => {
            const Icon = p.icon;
            return (
              <div key={i} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-navy-900">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-16">
          <h2 className="text-2xl font-extrabold text-navy-900">Export Process Timeline</h2>
          <div className="mt-6">
            <ExportTimeline />
          </div>
        </div>

        <div className="mt-16 rounded-3xl bg-navy-900 p-8 text-white sm:p-10">
          <h2 className="text-2xl font-extrabold">Certifications & Licences [Placeholder]</h2>
          <p className="mt-1 text-sm text-slate-300/80">
            Official certificate numbers and PDFs can be updated in the Admin Dashboard once verified.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c, idx) => (
              <div key={idx} className="rounded-2xl border border-navy-700 bg-royal-600/60 p-5">
                <div className="font-bold">{c.name}</div>
                <div className="mt-1 text-xs font-mono text-cyan-400">{c.code}</div>
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-300/80">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  {c.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
