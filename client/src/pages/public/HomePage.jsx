import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Download,
  ShieldCheck,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useI18n } from '../../context/I18nContext.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import ExportTimeline from '../../components/ExportTimeline.jsx';
import SeasonalCalendar from '../../components/SeasonalCalendar.jsx';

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
      `${settings?.companyName || 'Kasha Agro-Export'} — Company Profile (Placeholder)`,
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
      {/* HERO SECTION (StratosGroup aesthetic: White canvas, Navy bold + Royal Blue accent, Dark Navy visual card) */}
      <section className="relative overflow-hidden bg-white pb-20 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <span className="pill-badge">
              {hero.badge || 'ETHIOPIAN FARM-TO-PORT EXPORT PARTNER'}
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-navy-900 sm:text-5xl lg:text-[3.5rem]">
              {hero.headlineStart || 'Cultivating premium'}{' '}
              <span className="text-royal-600">{hero.headlineAccent || 'agricultural exports'}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => openRfq()} className="btn-primary">
                {t.nav.requestQuote}
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link to="/products" className="btn-outline">
                Explore Catalogue
              </Link>
              <button
                type="button"
                onClick={handleDownloadProfile}
                className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold text-royal-600 transition hover:text-royal-700"
              >
                <Download className="h-4 w-4" />
                {t.home.downloadProfile}
              </button>
            </div>
          </div>

          {/* Right Visual Card (Deep Navy frame + cyan/blue glassmorphic metric badge) */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 shadow-2xl ring-1 ring-navy-800">
              <img
                src={hero.heroImageUrl || '/images/hero-farm.jpg'}
                alt="Ethiopian agricultural farmland"
                className="aspect-[4/3] w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-900/20 to-transparent" />

              {/* Floating Glassmorphic Metric Card (like SYSTEM UPTIME 99.99%) */}
              <div className="absolute left-6 top-6 rounded-2xl border border-cyan-400/25 bg-navy-950/75 px-5 py-4 text-white shadow-lg backdrop-blur-md">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                  {hero.metricLabel || 'COLD-CHAIN COMPLIANCE [SAMPLE]'}
                </div>
                <div className="mt-1 text-3xl font-extrabold tracking-tight text-white">
                  {hero.metricValue || '99.2%'}
                </div>
              </div>

              {/* Bottom Caption */}
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-white">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                    Addis Ababa • Rift Valley • Sidama
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-white/90">
                    Air Cargo & Reefer Sea Freight Worldwide
                  </div>
                </div>
                <span className="hidden rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm sm:inline-block">
                  FOB / CIF
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KEY FIGURES STRIP */}
      <section className="border-y border-slate-100 bg-slate-50/70 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {figures.map((fig, i) => (
              <div key={i} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
                <div className="text-2xl font-extrabold text-navy-900">{fig.value}</div>
                <div className="mt-1 text-xs font-semibold text-slate-500">{fig.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT WE DO */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
              {t.home.whatWeDoBadge}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              {t.home.whatWeDoTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600">{t.home.whatWeDoSubtitle}</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {(services || []).slice(0, 4).map((srv) => (
              <div
                key={srv._id || srv.slug}
                className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-royal-200 hover:shadow-soft"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
                    <Truck className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-navy-900">{srv.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.summary}</p>
                </div>
                <Link
                  to="/services"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-royal-600 hover:text-royal-700"
                >
                  View Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS (StratosGroup-style 3-col grid) */}
      <section className="bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
                {t.home.featuredProductsBadge}
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                {t.home.featuredProductsTitle}
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-royal-600 underline decoration-royal-200 underline-offset-4 hover:text-royal-700"
            >
              {t.home.viewAllProducts} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {(featuredProducts || []).slice(0, 6).map((product) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
                onQuote={(p) => openRfq(p)}
                onInspect={() => navigate(`/products?highlight=${product.slug}`)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* EXPORT PROCESS TIMELINE */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
              {t.home.processBadge}
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              {t.home.processTitle}
            </h2>
          </div>

          <div className="mt-10">
            <ExportTimeline />
          </div>
        </div>
      </section>

      {/* SEASONAL AVAILABILITY CALENDAR */}
      <section className="bg-slate-50/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SeasonalCalendar products={featuredProducts || []} onSelectProduct={(p) => openRfq(p)} />
        </div>
      </section>

      {/* CERTIFICATIONS & QUALITY (Deep Navy section) */}
      <section className="bg-navy-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                {t.home.certificationsBadge}
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {t.home.certificationsTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-300">
                {t.home.placeholderNotice}
              </p>
            </div>
            <Link to="/quality" className="btn-primary">
              <ThermometerSnowflake className="h-4 w-4" />
              Explore Quality & Cold Chain
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((cert, i) => (
              <div key={i} className="rounded-2xl border border-navy-700 bg-navy-800/70 p-6">
                <div className="flex items-center justify-between">
                  <ShieldCheck className="h-6 w-6 text-cyan-400" />
                  <Award className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">{cert.name}</h3>
                <p className="mt-1 text-xs font-mono text-royal-400">{cert.code}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                  {cert.status}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS (Exact StratosGroup 3-column layout) */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-royal-600">
                OUR WORK
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
                Featured projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-royal-600 underline decoration-royal-200 underline-offset-4 hover:text-royal-700"
            >
              View all projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {(projects || []).slice(0, 3).map((proj) => (
              <div
                key={proj._id || proj.slug}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <img src={proj.imageUrl} alt={proj.title} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                    {proj.tag}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-navy-900">{proj.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{proj.summary}</p>
                  <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">{proj.location}</span>
                    <Link to="/projects" className="font-bold text-royal-600 hover:text-royal-700">
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
