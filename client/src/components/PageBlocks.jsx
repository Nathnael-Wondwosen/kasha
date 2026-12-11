import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Mail, MessageCircle, Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';
import { Reveal } from './Motion.jsx';

export const CONTAINER = 'page-container';

/** Compact image banner at the top of every inner page: breadcrumb, title, subtitle. (`badge` is accepted but no longer shown.) */
export function PageHero({ badge, title, accent, subtitle, image, crumb, stats = [], children }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {image && <img src={image} alt="" className="animate-ken-burns h-full w-full object-cover opacity-45" />}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-900/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-transparent to-navy-950/50" />
        <div className="bg-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-royal-600/25 blur-[110px]" />
        <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-cyan-400/10 blur-[100px]" />
      </div>

      <div className={`relative ${CONTAINER} pb-12 pt-28 sm:pb-14 sm:pt-32 lg:pb-16 lg:pt-36`}>
        <nav className="animate-fade-up flex items-center gap-1.5 text-xs font-medium text-slate-300/80" aria-label="Breadcrumb">
          <Link to="/" className="transition hover:text-white">
            Home
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-cyan-300">{crumb || title}</span>
        </nav>
        <h1
          className="animate-fade-up mt-4 max-w-3xl font-display text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-[2.5rem] lg:text-[2.875rem]"
          style={{ animationDelay: '80ms' }}
        >
          {title} {accent && <span className="text-cyan-300">{accent}</span>}
        </h1>
        {subtitle && (
          <p
            className="animate-fade-up mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-base"
            style={{ animationDelay: '160ms' }}
          >
            {subtitle}
          </p>
        )}
        {children && (
          <div className="animate-fade-up mt-7 flex flex-wrap items-center gap-4" style={{ animationDelay: '240ms' }}>
            {children}
          </div>
        )}
        {stats.length > 0 && (
          <dl
            className="animate-fade-up mt-9 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-xl sm:grid-cols-4"
            style={{ animationDelay: '320ms' }}
          >
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse bg-navy-950/70 px-5 py-4 transition hover:bg-navy-900/80">
                <dt className="mt-1 text-xs text-slate-400">{s.label}</dt>
                <dd className="font-display text-xl font-bold tracking-tight text-white">{s.value}</dd>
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
    <Reveal
      className={`flex flex-col justify-between gap-6 sm:flex-row sm:items-end ${
        center ? 'text-center sm:flex-col sm:items-center' : ''
      }`}
    >
      <div className={center ? 'mx-auto max-w-3xl' : 'max-w-3xl'}>
        <span className={`eyebrow ${dark ? 'eyebrow-dark' : ''}`}>{eyebrow}</span>
        <h2
          className={`mt-3 text-[1.75rem] font-extrabold leading-[1.18] tracking-tight sm:text-[2rem] lg:text-[2.375rem] ${
            dark ? 'text-white' : 'text-navy-900'
          }`}
        >
          {title}
        </h2>
        {intro && (
          <p className={`mt-4 text-base leading-relaxed sm:text-[17px] ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            {intro}
          </p>
        )}
      </div>
      {action}
    </Reveal>
  );
}

/** Closing call-to-action strip shared by inner pages. */
export function CtaBand({
  title = 'Ready to source from Ethiopia?',
  text = 'Tell us the product, volume, destination port and Incoterm. Our export desk replies with specifications, availability and a quotation.',
}) {
  const { openRfq, settings } = useSite();
  const email = settings?.contacts?.email;
  return (
    <section className="bg-page py-16 sm:py-20">
      <div className={CONTAINER}>
        <Reveal variant="zoom">
          <div className="relative isolate overflow-hidden rounded-[calc(2.25rem*var(--radius-scale))] bg-navy-950 px-6 py-14 text-white shadow-lift sm:px-12 lg:px-16 lg:py-16">
            <div className="absolute inset-0 -z-10" aria-hidden="true">
              <img src="/images/cargo-logistics.jpg" alt="" className="h-full w-full object-cover opacity-25" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-royal-800/60" />
              <div className="bg-grid-pattern absolute inset-0 opacity-50" />
              <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-cyan-400/25 blur-[100px]" />
              <div className="absolute -bottom-28 left-10 h-72 w-72 rounded-full bg-royal-600/40 blur-[100px]" />
            </div>

            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="eyebrow eyebrow-dark">Export desk</span>
                <h2 className="mt-4 text-[1.75rem] font-extrabold leading-[1.15] tracking-tight sm:text-[2.125rem] lg:text-[2.5rem]">
                  {title}
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">{text}</p>
              </div>
              <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
                <div className="flex flex-wrap gap-3 lg:justify-end">
                  <button type="button" onClick={() => openRfq()} className="btn-glow group">
                    Request a Quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  <Link to="/contact" className="btn-glass">
                    <MessageCircle className="h-4 w-4" /> Talk to the Export Desk
                  </Link>
                </div>
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-cyan-200"
                  >
                    <Mail className="h-4 w-4 text-cyan-300" /> {email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Simple accessible FAQ list using native details/summary. */
export function FaqList({ items }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details
          key={f.q}
          className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-colors open:border-royal-200 open:shadow-soft sm:p-6 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-navy-900">
            {f.q}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-royal-50 text-royal-600 transition-all duration-300 group-open:rotate-45 group-open:bg-royal-600 group-open:text-white">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="mt-3 pr-10 text-sm leading-relaxed text-slate-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
