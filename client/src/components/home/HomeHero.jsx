import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Download, MapPin, Pause, Play, Ship, Sprout, ThermometerSnowflake } from 'lucide-react';
import { useI18n } from '../../context/I18nContext.jsx';
import { CountUp } from '../Motion.jsx';
import { verifiedFigures } from '../../utils/figures.js';
import { useAppliedTheme } from '../../theme/useAppliedTheme.js';

const SLIDE_MS = 7000;

/** Strips "[Placeholder]" / "[Sample]" tags so display labels read cleanly. */
const clean = (s = '') => String(s).replace(/\s*\[(placeholder|sample)\]/gi, '');

/** Shown instead of numbers until an admin enters verified key figures. Describes services, makes no numeric claims. */
const CAPABILITIES = [
  { icon: Sprout, title: 'Sourced from Ethiopian growers', text: 'Fruit, vegetables, coffee and spices bought from farms and cooperatives.' },
  { icon: ClipboardCheck, title: 'Graded to your order', text: 'Sorted, sized and packed to the specification agreed with each buyer.' },
  { icon: ThermometerSnowflake, title: 'Cold-chain handling', text: 'Fresh produce kept cool between packing and dispatch.' },
  { icon: Ship, title: 'Air and sea freight', text: 'Shipments arranged by air or sea, with export documents prepared.' },
];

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

/** The farm-to-port story, one chapter per slide. Slide 1 copy comes from Admin → Settings → Hero. */
function buildSlides(hero) {
  return [
    {
      step: 'Source',
      stepNote: 'Highland & Rift Valley growers',
      image: hero.heroImageUrl || '/images/hero-farm.jpg',
      eyebrow: clean(hero.badge) || 'Ethiopian farm-to-port export partner',
      headline: hero.headlineStart || 'Cultivating premium',
      accent: hero.headlineAccent || 'agricultural exports',
      text:
        hero.subtitle ||
        'Direct farm-gate sourcing, cold-chain grading, and reliable international logistics from Ethiopia to global wholesale markets.',
    },
    {
      step: 'Pack',
      stepNote: 'Graded & packed for export',
      image: '/images/packhouse-coldchain.jpg',
      eyebrow: 'Packhouse & cold chain',
      headline: 'Graded and packed',
      accent: 'to your specification',
      text: 'Produce is sorted, graded and packed in export cartons to the specification agreed with each buyer, then kept cool on its way to the airport or port.',
    },
    {
      step: 'Ship',
      stepNote: 'Air via Addis · Sea via Djibouti',
      image: '/images/cargo-logistics.jpg',
      eyebrow: 'Air & sea logistics',
      headline: 'Shipped to your port by',
      accent: 'air and sea',
      text: 'Chilled air freight from Bole cargo terminal and reefer containers via Djibouti, quoted FOB, CFR or CIF with full export documentation.',
    },
  ];
}

/** Admin → Appearance → Homepage hero picks the layout; both share the facts band underneath. */
export default function HomeHero(props) {
  const { heroStyle } = useAppliedTheme();
  const verified = verifiedFigures(props.figures || []);
  return (
    <>
      {heroStyle === 'split' ? <SplitHero {...props} verified={verified} /> : <SlideshowHero {...props} />}
      <FactsBand verified={verified} />
    </>
  );
}

/** Light layout: message on the left, framed photo card on the right. */
function SplitHero({ hero = {}, verified, onQuote, onDownloadProfile }) {
  const { t } = useI18n();
  const slide = buildSlides(hero)[0];
  const lead = verified[0];
  return (
    <section className="relative isolate overflow-hidden bg-page pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
      <div className="bg-dot-pattern absolute inset-y-0 right-0 -z-10 hidden w-1/2 opacity-60 [mask-image:linear-gradient(to_left,black,transparent)] lg:block" aria-hidden="true" />
      <div className="page-container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <span className="pill-badge animate-fade-up">{slide.eyebrow}</span>
          <h1
            className="animate-fade-up mt-6 font-display text-[2.25rem] font-extrabold leading-[1.08] tracking-tight text-navy-900 sm:text-5xl lg:text-[3.25rem] xl:text-[3.5rem]"
            style={{ animationDelay: '80ms' }}
          >
            {slide.headline} <span className="text-royal-600">{slide.accent}</span>
          </h1>
          <p className="animate-fade-up mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg" style={{ animationDelay: '160ms' }}>
            {slide.text}
          </p>
          <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: '240ms' }}>
            <button type="button" onClick={() => onQuote?.()} className="btn-primary group w-full px-7 py-3.5 sm:w-auto">
              {t.nav.requestQuote}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link to="/products" className="btn-outline w-full px-7 py-3.5 sm:w-auto">
              Explore Our Produce
            </Link>
            <button type="button" onClick={onDownloadProfile} className="link-arrow px-2 py-2">
              <Download className="h-4 w-4" />
              {t.home.downloadProfile}
            </button>
          </div>
        </div>

        <div className="animate-fade-up lg:col-span-6" style={{ animationDelay: '120ms' }}>
          <div className="relative overflow-hidden rounded-[calc(2rem*var(--radius-scale))] bg-navy-900 shadow-lift ring-1 ring-navy-800">
            <img src={slide.image} alt="Ethiopian farmland" fetchpriority="high" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/10 to-transparent" />

            {/* Verified figure when one exists; otherwise a plain description, never an invented number. */}
            <div className="absolute left-5 top-5 rounded-2xl border border-white/15 bg-navy-950/70 px-5 py-4 text-white shadow-lg backdrop-blur-md sm:left-6 sm:top-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">{lead ? clean(lead.label) : 'Farm to port'}</div>
              <div className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-[1.75rem]">{lead ? lead.value : 'Source · Pack · Ship'}</div>
            </div>

            <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white sm:inset-x-6 sm:bottom-6">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <MapPin className="h-3.5 w-3.5" /> Highland & Rift Valley growers
                </div>
                <div className="mt-1 text-sm font-medium text-white/90">Air via Addis Ababa · Sea via Djibouti</div>
              </div>
              <span className="hidden shrink-0 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm sm:inline-block">
                FOB · CFR · CIF
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Full-screen photos telling the farm-to-port story, one chapter per slide. */
function SlideshowHero({ hero = {}, onQuote, onDownloadProfile }) {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const slides = buildSlides(hero);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const autoplay = !reduced && !paused;
  const slide = slides[active];

  return (
      <section
        className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-navy-950 text-white"
        aria-roledescription="carousel"
        aria-label="Kasha farm-to-port"
      >
        {/* ---------- Imagery ---------- */}
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {slides.map((s, i) => (
            <div
              key={s.step}
              className={`absolute inset-0 transition-opacity duration-[1500ms] ease-out ${
                i === active ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                key={i === active ? `on-${active}` : 'off'}
                src={s.image}
                alt=""
                fetchpriority={i === 0 ? 'high' : undefined}
                className={`h-full w-full object-cover ${i === active && !reduced ? 'animate-ken-burns' : ''}`}
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/60 to-navy-950/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-navy-950/55" />
        </div>

        {/* ---------- Message ---------- */}
        <div className="page-container flex flex-1 flex-col justify-center pb-12 pt-32 sm:pt-36 lg:pb-16">
          <div key={active} className="max-w-4xl">
            <div className="animate-fade-up flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
              <span className="font-mono text-cyan-300">{String(active + 1).padStart(2, '0')}</span>
              <span className="h-px w-10 bg-white/40" />
              <span>{slide.eyebrow}</span>
            </div>

            <h1
              className="animate-fade-up mt-7 font-display text-[2.25rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]"
              style={{ animationDelay: '100ms' }}
            >
              {slide.headline} <span className="text-cyan-300">{slide.accent}</span>
            </h1>

            <p
              className="animate-fade-up mt-7 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg lg:text-xl lg:leading-relaxed"
              style={{ animationDelay: '200ms' }}
            >
              {slide.text}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3">
            <button
              type="button"
              onClick={() => onQuote?.()}
              className="btn-glow group w-full px-8 py-4 shadow-lg sm:w-auto"
            >
              {t.nav.requestQuote}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <Link
              to="/products"
              className="btn-glass w-full px-8 py-4 sm:w-auto"
            >
              Explore Our Produce
            </Link>
            <button
              type="button"
              onClick={onDownloadProfile}
              className="inline-flex items-center gap-2 px-2 py-2 text-sm font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition hover:text-white hover:decoration-white"
            >
              <Download className="h-4 w-4" />
              {t.home.downloadProfile}
            </button>
          </div>
        </div>

        {/* ---------- Farm-to-port progress bar / slide control ---------- */}
        <div className="border-t border-white/15 bg-navy-950/40 backdrop-blur-md">
          <div className="page-container flex items-stretch">
            <div className="grid flex-1 grid-cols-3" role="tablist" aria-label="Slides">
              {slides.map((s, i) => {
                const on = i === active;
                return (
                  <button
                    key={s.step}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    className={`group relative py-5 pr-4 text-left sm:py-6 ${i > 0 ? 'pl-4 sm:pl-8' : ''}`}
                  >
                    <span className="absolute inset-x-0 top-0 h-[2px] bg-white/10">
                      {on && (
                        <span
                          key={`bar-${active}-${autoplay}`}
                          className="absolute inset-0 origin-left bg-cyan-300"
                          style={autoplay ? { animation: `kasha-progress ${SLIDE_MS}ms linear forwards` } : undefined}
                          onAnimationEnd={() => autoplay && setActive((v) => (v + 1) % slides.length)}
                        />
                      )}
                    </span>
                    <span className="flex items-baseline gap-3">
                      <span className={`font-mono text-xs ${on ? 'text-cyan-300' : 'text-white/40'}`}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-sm font-bold transition-colors sm:text-base ${
                          on ? 'text-white' : 'text-white/55 group-hover:text-white/85'
                        }`}
                      >
                        {s.step}
                      </span>
                    </span>
                    <span
                      className={`mt-1 hidden pl-8 text-sm transition-colors md:block ${
                        on ? 'text-white/70' : 'text-white/40'
                      }`}
                    >
                      {s.stepNote}
                    </span>
                  </button>
                );
              })}
            </div>
            {!reduced && (
              <div className="flex items-center pl-4 sm:pl-8">
                <button
                  type="button"
                  onClick={() => setPaused((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white/10"
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
  );
}

/** Key figures (verified only) or, until there are any, what the company does. */
function FactsBand({ verified }) {
  return (
      <section className="border-b border-slate-100 bg-page" aria-label={verified.length ? 'Key figures' : 'What we do'}>
        <div className="page-container py-10 sm:py-12">
          {verified.length > 0 ? (
            <dl className={`grid grid-cols-2 gap-x-6 gap-y-8 ${verified.length >= 4 ? 'lg:grid-cols-4' : verified.length === 3 ? 'lg:grid-cols-3' : ''} lg:gap-0`}>
              {verified.map((fig, i) => (
                <div key={fig.label} className={`flex flex-col-reverse ${i > 0 ? 'lg:border-l lg:border-slate-200 lg:pl-10' : ''}`}>
                  <dt className="mt-1.5 text-sm text-slate-500">{clean(fig.label)}</dt>
                  <dd className="font-display text-[1.75rem] font-bold tracking-tight text-navy-900 sm:text-[2rem]">
                    <CountUp value={fig.value} />
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {CAPABILITIES.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className={`flex items-start gap-4 ${i > 0 ? 'lg:border-l lg:border-slate-200 lg:pl-8' : ''} ${i < 3 ? 'lg:pr-8' : ''}`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="font-display text-[15px] font-bold leading-snug text-navy-900">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
  );
}
