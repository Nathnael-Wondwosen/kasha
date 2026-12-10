import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Boxes,
  CalendarDays,
  CheckCircle2,
  Images,
  MapPin,
  Plane,
  ShieldCheck,
  Sprout,
  Store,
  ThermometerSnowflake,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useI18n } from '../../context/I18nContext.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import ExportTimeline from '../../components/ExportTimeline.jsx';
import SeasonalCalendar from '../../components/SeasonalCalendar.jsx';
import HomeHero from '../../components/home/HomeHero.jsx';
import { Reveal } from '../../components/Motion.jsx';
import { CtaBand, SectionHeading } from '../../components/PageBlocks.jsx';
import {
  AboutIntro,
  GlobalReach,
  MarketMarquee,
  ServicesShowcase,
  WhoWeServe,
  WhyChooseUs,
} from '../../components/HomeSections.jsx';
import { formatDate } from './SecondaryPages.jsx';
import { FALLBACK_GALLERY, FALLBACK_POSTS } from '../../data/fallbackData.js';

const SERVICE_ICONS = { export: Plane, import_sourcing: Boxes, wholesale: Store, production: Sprout };

const viewAll = (to, label) => (
  <Link to={to} className="link-arrow shrink-0">
    {label} <ArrowRight className="h-4 w-4" />
  </Link>
);

export default function HomePage() {
  const { settings, featuredProducts, services, projects, openRfq } = useSite();
  const { t } = useI18n();
  const navigate = useNavigate();

  const hero = settings?.hero || {};
  const figures = settings?.keyFigures || [];
  const certifications = settings?.certifications || [];

  const handleDownloadProfile = () => {
    if (settings?.companyProfileUrl) {
      window.open(settings.companyProfileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    const content = [
      `${settings?.companyName || 'Kasha Trading'} — Company Profile (Placeholder)`,
      `Tagline: ${settings?.tagline || ''}`,
      `Email: ${settings?.contacts?.email || ''}`,
      `Phone: ${settings?.contacts?.phone || ''}`,
      '',
      'Products:',
      ...(featuredProducts || []).map((p) => `- ${p.name} (${p.origin}) | MOQ: ${p.minOrder}`),
      '',
      'Note: Replace this generated placeholder with your official PDF via Admin -> Settings.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kasha-company-profile-placeholder.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white">
      <HomeHero
        hero={hero}
        figures={figures}
        products={featuredProducts || []}
        onQuote={() => openRfq()}
        onDownloadProfile={handleDownloadProfile}
      />

      <MarketMarquee />

      <AboutIntro companyName={(settings?.companyName || 'Kasha Trading').replace(/\s*\[Placeholder\]/i, '')} />

      <ServicesShowcase
        services={services || []}
        icons={SERVICE_ICONS}
        badge={t.home.whatWeDoBadge}
        title={t.home.whatWeDoTitle}
        subtitle={t.home.whatWeDoSubtitle}
      />

      <WhyChooseUs />

      {/* FEATURED PRODUCTS */}
      <section className="relative overflow-hidden bg-slate-50/70 py-20 sm:py-24">
        <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-royal-100/60 blur-[120px]" aria-hidden="true" />
        <div className="page-container relative">
          <SectionHeading
            eyebrow={t.home.featuredProductsBadge}
            title={t.home.featuredProductsTitle}
            intro="Export-graded, cold-chain handled and packed to your specification. Every line ships with full phytosanitary documentation."
            action={viewAll('/products', t.home.viewAllProducts)}
          />

          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {(featuredProducts || []).slice(0, 6).map((product, i) => (
              <Reveal key={product._id || product.slug} delay={(i % 3) * 100}>
                <ProductCard
                  product={product}
                  onQuote={(p) => openRfq(p)}
                  onInspect={() => navigate(`/products?highlight=${product.slug}`)}
                />
              </Reveal>
            ))}

            {/* Fills the last row when the product count leaves a gap */}
            {(featuredProducts || []).slice(0, 6).length % 3 !== 0 && (
              <Reveal delay={200}>
                <div className="relative isolate flex h-full min-h-[22rem] flex-col justify-between overflow-hidden rounded-3xl bg-navy-950 p-8 text-white shadow-lift">
                  <img
                    src="/images/product-coffee-herbs.jpg"
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy-950 via-navy-950/85 to-royal-800/70" />
                  <div className="bg-grid-pattern absolute inset-0 -z-10 opacity-60" />
                  <div>
                    <span className="eyebrow eyebrow-dark">Full catalogue</span>
                    <h3 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">
                      Fruits, vegetables, coffee, pulses, herbs &amp; spices
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      Can&apos;t see what you need? We source to specification. Tell us the product, grade and volume.
                    </p>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/products" className="btn-glow group">
                      Browse catalogue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <button type="button" onClick={() => openRfq()} className="btn-glass">
                      Custom request
                    </button>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* EXPORT PROCESS TIMELINE */}
      <section className="bg-white py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading
            eyebrow={t.home.processBadge}
            title={t.home.processTitle}
            intro="Five clear steps, one accountable team. You always know where your order is and what happens next."
            center
          />
          <div className="mt-14">
            <ExportTimeline />
          </div>
        </div>
      </section>

      {/* SEASONAL AVAILABILITY CALENDAR */}
      <section className="bg-slate-50/70 py-20 sm:py-24">
        <div className="page-container">
          <Reveal>
            <SeasonalCalendar products={featuredProducts || []} onSelectProduct={(p) => openRfq(p)} />
          </Reveal>
        </div>
      </section>

      <GlobalReach />

      {/* CERTIFICATIONS & QUALITY */}
      <section className="relative isolate overflow-hidden bg-navy-950 py-20 text-white sm:py-24 lg:py-28">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <img src="/images/packhouse-coldchain.jpg" alt="" className="h-full w-full object-cover opacity-15" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950 via-navy-950/90 to-navy-950" />
          <div className="bg-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div className="absolute left-1/2 top-0 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-royal-600/25 blur-[120px]" />
        </div>
        <div className="page-container">
          <SectionHeading
            dark
            eyebrow={t.home.certificationsBadge}
            title={t.home.certificationsTitle}
            intro={t.home.placeholderNotice}
            action={
              <Link to="/quality" className="btn-glow group shrink-0">
                <ThermometerSnowflake className="h-4 w-4" />
                Explore Quality & Cold Chain
              </Link>
            }
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((cert, i) => (
              <Reveal key={cert.name || i} delay={i * 100}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-cyan-300/40 hover:bg-white/[0.08]">
                  <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300 ring-1 ring-cyan-300/25">
                      <ShieldCheck className="h-6 w-6" />
                    </span>
                    <Award className="h-5 w-5 text-slate-500 transition-colors group-hover:text-leaf-300" />
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold">{cert.name}</h3>
                  <p className="mt-1 font-mono text-xs text-royal-300">{cert.code}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                    {cert.status}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading eyebrow="Our work" title="Featured projects" action={viewAll('/projects', 'View all projects')} />

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {(projects || []).slice(0, 3).map((proj, i) => (
              <Reveal key={proj._id || proj.slug} delay={i * 110}>
                <Link
                  to="/projects"
                  className="group relative block aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy-900 shadow-card transition-shadow duration-500 hover:shadow-lift"
                >
                  <img
                    src={proj.imageUrl}
                    alt={proj.title}
                    className="h-full w-full object-cover transition duration-[1.2s] ease-out group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-navy-950/55 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    {proj.tag}
                  </span>
                  <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy-900 opacity-0 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100">
                    <ArrowUpRight className="h-5 w-5 -rotate-45" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                    {proj.location && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <MapPin className="h-3.5 w-3.5" /> {proj.location}
                      </span>
                    )}
                    <h3 className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl">{proj.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300 transition-all duration-500 [@media(hover:hover)]:max-h-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:max-h-24 [@media(hover:hover)]:group-hover:opacity-100">
                      {proj.summary}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <WhoWeServe onQuote={() => openRfq()} />

      {/* LATEST NEWS */}
      <section className="bg-white py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading
            eyebrow="News & harvest updates"
            title="Latest from the farm and port"
            action={viewAll('/news', 'All news')}
          />
          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {FALLBACK_POSTS.slice(0, 3).map((post, i) => (
              <Reveal key={post._id} delay={i * 110}>
                <Link
                  to="/news"
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-royal-200 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110"
                      loading="lazy"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-royal-700 backdrop-blur">
                      {post.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                      <CalendarDays className="h-3.5 w-3.5" /> {formatDate(post.date)}
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold leading-snug text-navy-900 transition-colors group-hover:text-royal-700">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">{post.excerpt}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-royal-600">
                      Read update <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="bg-slate-50/70 py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading
            eyebrow="Gallery"
            title="Inside our operations"
            action={
              <Link to="/gallery" className="btn-outline shrink-0">
                <Images className="h-4 w-4" /> View full gallery
              </Link>
            }
          />
          <div className="mt-12 grid auto-rows-[160px] grid-cols-2 gap-4 sm:auto-rows-[200px] md:grid-cols-4 lg:auto-rows-[230px]">
            {FALLBACK_GALLERY.slice(0, 5).map((item, i) => (
              <Reveal
                key={item._id}
                variant="zoom"
                delay={i * 80}
                className={i === 0 ? 'col-span-2 row-span-2' : ''}
              >
                <Link to="/gallery" className="group relative block h-full overflow-hidden rounded-3xl bg-slate-200">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/0 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute bottom-0 p-4 sm:p-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">{item.category}</span>
                    <p className={`font-bold text-white ${i === 0 ? 'text-lg sm:text-xl' : 'text-sm'}`}>{item.title}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
