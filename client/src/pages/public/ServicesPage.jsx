import { CheckCircle2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';

export default function ServicesPage() {
  const { services, openRfq } = useSite();

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">OUR SERVICES</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">
          Export, Import & Agricultural Supply
        </h1>
        <p className="mt-2 max-w-2xl text-base text-slate-600">
          Integrated sourcing, cold-chain packing, wholesale distribution, and trade execution.
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {(services || []).map((srv) => (
            <div key={srv._id || srv.slug} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
              {srv.imageUrl && (
                <div className="aspect-[16/9] overflow-hidden bg-royal-50">
                  <img src={srv.imageUrl} alt={srv.title} className="h-full w-full object-cover" loading="lazy" />
                </div>
              )}
              <div className="p-7">
                <h2 className="text-2xl font-bold text-navy-900">{srv.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.summary}</p>
                <ul className="mt-5 space-y-2">
                  {(srv.highlights || []).map((h, i) => (
                    <li key={i} className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-royal-600" />
                      {h}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openRfq()} className="btn-primary mt-6">
                  Inquire About This Service
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
