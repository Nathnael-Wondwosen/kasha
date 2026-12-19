import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ThermometerSnowflake,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';
import { useOrder } from '../../utils/useOrder.js';
import { useI18n } from '../../context/I18nContext.jsx';
import ProductCard from '../../components/ProductCard.jsx';
import HomeHero from '../../components/home/HomeHero.jsx';
import { Reveal } from '../../components/Motion.jsx';
import { CtaBand, SectionHeading } from '../../components/PageBlocks.jsx';
import {
  AboutIntro,
  ServicesShowcase,
  WhoWeServe,
  WhyChooseUs,
} from '../../components/HomeSections.jsx';
import NewsCard from '../../components/NewsCard.jsx';
import { DIVISIONS } from '../../data/company.js';
import { apiRequest } from '../../services/api.js';
import { normalizePost } from '../../utils/news.js';

const viewAll = (to, label) => (
  <Link to={to} className="link-arrow shrink-0">
    {label} <ArrowRight className="h-4 w-4" />
  </Link>
);

export default function HomePage() {
  const { settings, featuredProducts, projects } = useSite();
  const { t } = useI18n();
  const navigate = useNavigate();
  const openOrder = useOrder();
  const [latestNews, setLatestNews] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiRequest('/api/public/news?limit=3')
      .then((res) => {
        if (!cancelled) setLatestNews((res.posts || []).map(normalizePost));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const products = (featuredProducts || []).slice(0, 6);
  const hero = settings?.hero || {};
  const figures = settings?.keyFigures || [];
  const certifications = settings?.certifications || [];

  // The button is only shown once a profile PDF has been linked in Admin → Settings.
  const handleDownloadProfile = settings?.companyProfileUrl
    ? () => window.open(settings.companyProfileUrl, '_blank', 'noopener,noreferrer')
    : undefined;

  return (
    <div className="bg-page">
      <HomeHero
        hero={hero}
        figures={figures}
        onDownloadProfile={handleDownloadProfile}
      />

      <AboutIntro companyName={settings?.companyName || 'Kasha Forest General Trading P.L.C.'} />

      <ServicesShowcase
        services={DIVISIONS}
        badge={t.home.whatWeDoBadge}
        title={t.home.whatWeDoTitle}
        subtitle={t.home.whatWeDoSubtitle}
      />

      <WhyChooseUs />

      {/* FEATURED PRODUCTS */}
      {products.length > 0 && (
      <section className="relative overflow-hidden bg-slate-50/70 py-20 sm:py-24">
        <div className="absolute -right-40 top-20 h-96 w-96 rounded-full bg-royal-100/60 blur-[120px]" aria-hidden="true" />
        <div className="page-container relative">
          <SectionHeading
            eyebrow={t.home.featuredProductsBadge}
            title={t.home.featuredProductsTitle}
            intro="Order any item below, or tell us what you need."
            action={viewAll('/products', t.home.viewAllProducts)}
          />

          <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product, i) => (
              <Reveal key={product._id || product.slug} delay={(i % 3) * 100}>
                <ProductCard
                  product={product}
                  onQuote={openOrder}
                  onInspect={() => navigate(`/products?highlight=${product.slug}`)}
                />
              </Reveal>
            ))}

            {/* Fills the last row when the product count leaves a gap */}
            {products.length % 3 !== 0 && (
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
                    <h3 className="mt-4 text-2xl font-extrabold leading-tight">
                      Agricultural products &amp; industrial plant supplies
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      Can&apos;t see what you need? Tell us the item, specification and quantity.
                    </p>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/products" className="btn-glow group">
                      Browse catalogue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                    <Link to="/order" className="btn-glass">
                      Custom request
                    </Link>
                  </div>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>
      )}

      {/* CERTIFICATIONS & QUALITY: shown once real certificates are added. */}
      {certifications.length > 0 && (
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
      )}

      {/* FEATURED PROJECTS: shown once real projects are added. */}
      {projects?.length > 0 && (
      <section className="bg-page py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading eyebrow="Our work" title="Featured projects" action={viewAll('/projects', 'View all projects')} />

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {(projects || []).slice(0, 3).map((proj, i) => (
              <Reveal key={proj._id || proj.slug} delay={i * 110}>
                <Link
                  to="/projects"
                  className="group relative block aspect-[4/5] overflow-hidden rounded-[calc(2rem*var(--radius-scale))] bg-navy-900 shadow-card transition-shadow duration-500 hover:shadow-lift"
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
      )}

      {/* LATEST NEWS: appears as soon as an article is published. */}
      {latestNews.length > 0 && (
      <section className="bg-page py-20 sm:py-24">
        <div className="page-container">
          <SectionHeading eyebrow="News & updates" title="Latest from Kasha" action={viewAll('/news', 'All news')} />
          <div className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
            {latestNews.map((post, i) => (
              <Reveal key={post._id || post.slug} delay={i * 110}>
                <NewsCard post={post} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      <WhoWeServe />

      <CtaBand />
    </div>
  );
}
