import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Download, FileText, Pause, Play, ThermometerSnowflake } from 'lucide-react';
import { useI18n } from '../../context/I18nContext.jsx';
import { CountUp } from '../Motion.jsx';
import Swash from '../Swash.jsx';

const SLIDE_MS = 6500;
const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const CATEGORY_LABELS = {
  fruits: 'Fresh Fruits',
  vegetables: 'Vegetables',
  coffee_pulses: 'Coffee & Pulses',
  herbs_spices: 'Herbs & Spices',
};

/** Strips "[Placeholder]" / "[Sample]" tags so display labels read cleanly. */
const clean = (s = '') => String(s).replace(/\s*\[(placeholder|sample)\]/gi, '');
const isTagged = (s = '') => /\[(placeholder|sample)\]/i.test(s);

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

export default function HomeHero({ hero = {}, figures = [], products = [], onQuote, onDownloadProfile }) {
  const { t, lang } = useI18n();
  const reduced = useReducedMotion();
  const slides = products.filter((p) => p.imageUrl).slice(0, 4);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);

  const count = slides.length;
  const index = count ? active % count : 0;
  const current = slides[index];
  const autoplay = count > 1 && !reduced && !paused;
  const currentMonth = new Date().getMonth() + 1;

  const hasPlaceholderFigures =
    figures.some((f) => f.isPlaceholder || isTagged(f.label)) || isTagged(hero.metricLabel);

  const name = (p) => (lang === 'am' && p.am?.name ? p.am.name : p.name);
  const specs = current
    ? [
        ['Origin', clean(current.origin)],
        ['Grade', current.grade],
        ['Min. order', current.minOrder],
        ['Shelf life', current.shelfLife],
        ['Storage', current.storageTemp],
      ].filter(([, v]) => v)
    : [];

  return (
    <section className="relative isolate overflow-hidden bg-[#F5F7FA]">
      {/* Soft background texture */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="bg-dot-pattern absolute right-0 top-0 h-[34rem] w-[46rem] opacity-80 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
        <div className="absolute -left-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-royal-100/70 blur-[120px]" />
        <div className="absolute right-1/4 top-1/3 h-72 w-72 rounded-full bg-leaf-300/20 blur-[110px]" />
      </div>

      <div className="page-container pb-16 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
        {/* ---------- Eyebrow row ---------- */}
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pl-2 pr-4 text-[11px] font-bold uppercase tracking-[0.18em] text-navy-900 shadow-card sm:text-xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-leaf-400/20">
              <span className="animate-pulse-ring h-2 w-2 rounded-full bg-leaf-500" />
            </span>
            {clean(hero.badge) || 'Ethiopian farm-to-port export partner'}
          </span>
          {hero.metricValue && (
            <span className="hidden items-center gap-3 text-sm text-slate-500 md:inline-flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-royal-600 shadow-card ring-1 ring-slate-200">
                <ThermometerSnowflake className="h-4 w-4" />
              </span>
              <span>
                <strong className="font-extrabold text-navy-900">{hero.metricValue}</strong>{' '}
                {clean(hero.metricLabel).toLowerCase() || 'cold-chain compliance'}
              </span>
            </span>
          )}
        </div>

        {/* ---------- Headline ---------- */}
        <h1
          className="animate-fade-up mt-8 max-w-[18ch] font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-navy-900 sm:text-6xl lg:max-w-none lg:text-7xl xl:text-[5.4rem]"
          style={{ animationDelay: '120ms' }}
        >
          {hero.headlineStart || 'Cultivating premium'}{' '}
          <span
            aria-hidden="true"
            className="relative -mt-[0.12em] mr-[0.15em] hidden h-[0.8em] w-[1.75em] overflow-hidden rounded-full align-middle shadow-soft ring-4 ring-white sm:inline-block"
          >
            <img src="/images/product-avocado.jpg" alt="" className="h-full w-full object-cover" />
          </span>
          <Swash>{hero.headlineAccent || 'agricultural exports'}</Swash>
        </h1>

        {/* ---------- Sub copy + actions ---------- */}
        <div
          className="animate-fade-up mt-10 grid gap-8 lg:grid-cols-12 lg:items-end"
          style={{ animationDelay: '240ms' }}
        >
          <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:col-span-6">{hero.subtitle}</p>
          <div className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end">
            <button type="button" onClick={() => onQuote?.()} className="btn-accent group w-full px-7 py-3.5 sm:w-auto">
              {t.nav.requestQuote}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link to="/products" className="btn-outline w-full px-7 py-3.5 sm:w-auto">
              Explore Catalogue
            </Link>
            <button
              type="button"
              onClick={onDownloadProfile}
              className="inline-flex items-center gap-2 px-2 py-2 text-sm font-semibold text-slate-600 transition hover:text-royal-700"
            >
              <Download className="h-4 w-4 text-royal-600" />
              {t.home.downloadProfile}
            </button>
          </div>
        </div>

        {/* ---------- Produce showcase ---------- */}
        {current && (
          <div
            className="animate-fade-up relative mt-12 overflow-hidden rounded-[2rem] bg-navy-950 shadow-lift lg:mt-14 lg:h-[560px] lg:rounded-[2.5rem]"
            style={{ animationDelay: '360ms' }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
            onPointerLeave={() => setHovering(false)}
            aria-roledescription="carousel"
            aria-label="Export produce showcase"
          >
            {/* Imagery */}
            <div className="relative h-[340px] sm:h-[420px] lg:absolute lg:inset-0 lg:h-auto">
              {slides.map((p, i) => (
                <img
                  key={p._id || p.slug}
                  src={p.imageUrl}
                  alt={i === index ? name(p) : ''}
                  aria-hidden={i !== index}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-out ${
                    i === index ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent lg:bg-gradient-to-r lg:from-navy-950/85 lg:via-navy-950/30 lg:to-transparent" />

              {/* Editorial caption */}
              <div key={`cap-${index}`} className="absolute left-8 top-8 hidden max-w-md text-white lg:block xl:left-10 xl:top-10">
                <div className="animate-fade-up font-mono text-sm tracking-widest text-white/60">
                  {String(index + 1).padStart(2, '0')} <span className="text-white/30">/ {String(count).padStart(2, '0')}</span>
                </div>
                <p className="animate-fade-up mt-4 text-3xl font-extrabold leading-tight tracking-tight" style={{ animationDelay: '80ms' }}>
                  {name(current)}
                </p>
                <p className="animate-fade-up mt-3 text-base leading-relaxed text-slate-200/90" style={{ animationDelay: '160ms' }}>
                  {lang === 'am' && current.am?.shortDescription ? current.am.shortDescription : current.shortDescription}
                </p>
              </div>

              {/* Tabs with autoplay progress */}
              <div className="absolute inset-x-0 bottom-0 lg:right-[26rem]">
                <div className="flex items-stretch gap-1 overflow-x-auto px-4 pb-4 sm:px-6 lg:px-8 lg:pb-7 xl:px-10" role="tablist">
                  {slides.map((p, i) => {
                    const on = i === index;
                    return (
                      <button
                        key={p._id || p.slug}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        onClick={() => setActive(i)}
                        className="group min-w-[8.5rem] flex-1 pt-4 text-left"
                      >
                        <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/20">
                          {on && (
                            <span
                              key={`bar-${index}-${autoplay}`}
                              className="absolute inset-0 origin-left rounded-full bg-leaf-400"
                              style={
                                autoplay
                                  ? {
                                      animation: `kasha-progress ${SLIDE_MS}ms linear forwards`,
                                      animationPlayState: hovering ? 'paused' : 'running',
                                    }
                                  : undefined
                              }
                              onAnimationEnd={() => autoplay && setActive((v) => (v + 1) % count)}
                            />
                          )}
                        </span>
                        <span
                          className={`mt-3 block truncate text-sm font-bold transition-colors ${
                            on ? 'text-white' : 'text-white/55 group-hover:text-white/85'
                          }`}
                        >
                          <span className="mr-2 font-mono text-xs text-white/40">{String(i + 1).padStart(2, '0')}</span>
                          {name(p)}
                        </span>
                      </button>
                    );
                  })}
                  {count > 1 && !reduced && (
                    <button
                      type="button"
                      onClick={() => setPaused((v) => !v)}
                      className="ml-2 mt-3 flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-full border border-white/25 text-white transition hover:bg-white/10"
                      aria-label={paused ? 'Play showcase' : 'Pause showcase'}
                    >
                      {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Spec sheet */}
            <div className="relative bg-white p-6 sm:p-8 lg:absolute lg:bottom-5 lg:right-5 lg:top-5 lg:w-[23.5rem] lg:rounded-[1.75rem] lg:p-7">
              <div key={`spec-${index}`} className="flex h-full flex-col">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  <span className="inline-flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-royal-600" /> Spec sheet
                  </span>
                  {current.hsCode && <span className="font-mono tracking-normal">HS {current.hsCode}</span>}
                </div>

                <div className="animate-fade-up mt-5">
                  <span className="text-xs font-bold text-royal-600">{CATEGORY_LABELS[current.category] || current.category}</span>
                  <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-navy-900">{name(current)}</h2>
                </div>

                <dl className="animate-fade-up mt-5 text-sm" style={{ animationDelay: '60ms' }}>
                  {specs.map(([label, value]) => (
                    <div key={label} className="flex items-baseline gap-3 border-b border-dashed border-slate-200 py-2.5 last:border-0">
                      <dt className="w-24 shrink-0 text-slate-400">{label}</dt>
                      <dd className="font-semibold text-navy-900">{value}</dd>
                    </div>
                  ))}
                </dl>

                {(current.seasonMonths || []).length > 0 && (
                  <div className="animate-fade-up mt-4" style={{ animationDelay: '120ms' }}>
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">Export window</div>
                    <div className="mt-2.5 grid grid-cols-12 gap-1">
                      {MONTH_INITIALS.map((m, i) => {
                        const on = current.seasonMonths.includes(i + 1);
                        const now = i + 1 === currentMonth;
                        return (
                          <div key={i} className="text-center">
                            <div
                              className={`h-6 rounded-md ${on ? 'bg-royal-600' : 'bg-slate-100'} ${
                                now ? 'ring-2 ring-leaf-400 ring-offset-1' : ''
                              }`}
                            />
                            <div className={`mt-1 text-[10px] font-bold ${now ? 'text-navy-900' : 'text-slate-400'}`}>{m}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-center gap-3 lg:mt-auto">
                  <button type="button" onClick={() => onQuote?.(current)} className="btn-primary flex-1 py-2.5">
                    Request this product
                  </button>
                  <Link
                    to={`/products?highlight=${current.slug}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-navy-900 transition hover:border-royal-300 hover:text-royal-600"
                    aria-label={`Full specifications for ${current.name}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------- Key figures ---------- */}
        {figures.length > 0 && (
          <div className="mt-12 lg:mt-14">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-slate-200 pt-10 lg:grid-cols-4 lg:gap-0">
              {figures.map((fig, i) => (
                <div key={fig.label} className={`flex flex-col-reverse ${i > 0 ? 'lg:border-l lg:border-slate-200 lg:pl-8' : ''}`}>
                  <dt className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{clean(fig.label)}</dt>
                  <dd className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                    <CountUp value={fig.value} />
                  </dd>
                </div>
              ))}
            </dl>
            {hasPlaceholderFigures && (
              <p className="mt-6 text-xs text-slate-400">Indicative figures, pending company verification.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
