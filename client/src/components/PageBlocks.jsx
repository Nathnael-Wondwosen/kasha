import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

export const CONTAINER = 'page-container';

/** Full-width image banner used at the top of every inner page. */
export function PageHero({ badge, title, accent, subtitle, image, crumb, stats = [], children }) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      {image && (
        <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-900/40" />
      <div className={`relative ${CONTAINER} py-16 sm:py-20 lg:py-24`}>
        <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-300/80">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-cyan-400">{crumb || title}</span>
        </nav>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-white/5 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur-sm">
          {badge}
        </span>
        <h1 className="mt-5 max-w-4xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
          {title} {accent && <span className="text-royal-400">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{subtitle}</p>}
        {children && <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>}
        {stats.length > 0 && (
          <dl className="mt-12 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="bg-navy-950/70 px-5 py-4 backdrop-blur-sm">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{s.label}</dt>
                <dd className="mt-1 text-2xl font-extrabold text-white">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}

/** Eyebrow + heading + optional intro paragraph. */
export function SectionHeading({ eyebrow, title, intro, dark = false, center = false, action }) {
  return (
    <div className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-end ${center ? 'text-center sm:flex-col sm:items-center' : ''}`}>
      <div className={center ? 'mx-auto max-w-3xl' : 'max-w-3xl'}>
        <span className={`text-xs font-bold uppercase tracking-widest ${dark ? 'text-cyan-400' : 'text-royal-600'}`}>
          {eyebrow}
        </span>
        <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${dark ? 'text-white' : 'text-navy-900'}`}>
          {title}
        </h2>
        {intro && <p className={`mt-3 text-base leading-relaxed ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{intro}</p>}
      </div>
      {action}
    </div>
  );
}

/** Closing call-to-action strip shared by inner pages. */
export function CtaBand({
  title = 'Ready to source from Ethiopia?',
  text = 'Tell us the product, volume, destination port and Incoterm. Our export desk replies with specifications, availability and a quotation.',
}) {
  const { openRfq } = useSite();
  return (
    <section className="bg-white py-16">
      <div className={CONTAINER}>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-royal-700 via-royal-600 to-navy-800 px-8 py-12 text-white shadow-soft sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="relative max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
            <p className="mt-3 text-base text-blue-100">{text}</p>
          </div>
          <div className="relative mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <button
              type="button"
              onClick={() => openRfq()}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-royal-700 transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Request a Quote <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" /> Talk to the Export Desk
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Simple accessible FAQ list using native details/summary. */
export function FaqList({ items }) {
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card">
      {items.map((f) => (
        <details key={f.q} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer items-center justify-between gap-4 text-base font-bold text-navy-900">
            {f.q}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-royal-50 text-royal-600 transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
