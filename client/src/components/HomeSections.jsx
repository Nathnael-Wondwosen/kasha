import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, Sprout } from 'lucide-react';
import { Reveal } from './Motion.jsx';
import { SectionHeading } from './PageBlocks.jsx';
import { AUDIENCES, VALUE_PROPS } from '../data/company.js';

/* ------------------------------------------------------------------ */
/* Who we are                                                          */
/* ------------------------------------------------------------------ */

const INTRO_POINTS = [
  'Import and export of agricultural products',
  'Industrial plant machinery, spare parts and inputs',
  'Bulk and institutional supply',
  'Based in Addisugebeya, Addis Ababa',
];

export function AboutIntro({ companyName }) {
  return (
    <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
      <div className="bg-dot-pattern absolute -left-10 top-10 h-72 w-72 opacity-70 [mask-image:radial-gradient(circle,black,transparent_70%)]" />
      <div className="page-container relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal variant="left" className="relative">
          <div className="grid grid-cols-5 gap-4">
            <div className="group col-span-3 overflow-hidden rounded-[calc(2rem*var(--radius-scale))] shadow-lift">
              <img
                src="/images/outgrower-farmers.jpg"
                alt=""
                className="aspect-[3/4] h-full w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                loading="lazy"
              />
            </div>
            <div className="col-span-2 grid gap-4 pt-10">
              <div className="group overflow-hidden rounded-[calc(2rem*var(--radius-scale))] shadow-card">
                <img
                  src="/images/packhouse-coldchain.jpg"
                  alt=""
                  className="aspect-square w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="group overflow-hidden rounded-[calc(2rem*var(--radius-scale))] shadow-card">
                <img
                  src="/images/cargo-logistics.jpg"
                  alt=""
                  className="aspect-square w-full object-cover transition duration-[1.2s] group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="animate-float absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white/95 px-5 py-4 shadow-lift backdrop-blur sm:left-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-royal-600 to-cyan-500 text-white shadow-glow">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold text-navy-900">Import &amp; Export</div>
              <div className="text-xs text-slate-500">General trading</div>
            </div>
          </div>
          <div className="animate-float-delayed absolute -top-5 right-2 hidden items-center gap-2 rounded-full bg-navy-950 px-4 py-2 text-xs font-bold text-white shadow-lift sm:flex">
            <MapPin className="h-3.5 w-3.5 text-cyan-300" /> Addisugebeya · Addis Ababa
          </div>
        </Reveal>

        <Reveal variant="right" delay={120}>
          <span className="eyebrow">Who we are</span>
          <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] tracking-tight sm:text-[2rem] lg:text-[2.375rem] text-navy-900">
            Your reliable <span className="text-gradient-royal">import and export partner</span>
          </h2>
          <p className="text-justify-prose mt-6 text-base leading-relaxed text-slate-600 sm:text-[17px]">
            {companyName} is a general trading company that sources and supplies agricultural products and industrial
            plant inputs and solutions for government institutions, private enterprises, wholesalers and NGOs.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {INTRO_POINTS.map((p) => (
              <li
                key={p}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-sm font-medium text-slate-700 transition hover:border-royal-100 hover:bg-royal-50/50"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link to="/about" className="btn-primary group">
              More About Us <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/services" className="btn-outline">
              Our Services
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* What we do (services)                                               */
/* ------------------------------------------------------------------ */

export function ServicesShowcase({ services = [], badge, title, subtitle }) {
  return (
    <section className="bg-slate-50/70 py-20 sm:py-24">
      <div className="page-container">
        <SectionHeading
          eyebrow={badge}
          title={title}
          intro={subtitle}
          action={
            <Link to="/products" className="link-arrow shrink-0">
              All products <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {services.slice(0, 4).map((srv, i) => {
            const Icon = srv.icon;
            return (
              <Reveal key={srv.id} delay={i * 100}>
                <Link
                  to={`/products?category=${srv.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-royal-200 hover:shadow-lift"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                    {srv.image && (
                      <img
                        src={srv.image}
                        alt=""
                        className="h-full w-full object-cover transition duration-[1.2s] group-hover:scale-110"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
                    <span className="absolute right-4 top-4 font-mono text-xs font-bold text-white/80">0{i + 1}</span>
                  </div>
                  <div className="relative flex flex-1 flex-col p-6 pt-9">
                    <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-royal-600 shadow-soft ring-1 ring-slate-100 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white">
                      <Icon className="h-6 w-6" />
                    </span>
                    <h3 className="text-lg font-extrabold text-navy-900">{srv.title}</h3>
                    <p className="text-justify-prose mt-2 flex-1 text-sm leading-relaxed text-slate-600">{srv.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-royal-600">
                      View products
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why choose us                                                       */
/* ------------------------------------------------------------------ */


export function WhyChooseUs() {
  return (
    <section className="bg-page py-20 sm:py-24 lg:py-28">
      <div className="page-container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Why choose us"
              title="A supplier you can rely on"
              intro="Reliability, quality standards and bulk order capability for institutional and commercial buyers."
            />
            <Reveal delay={150} className="mt-8 overflow-hidden rounded-3xl">
              <div className="relative">
                <img src="/images/product-avocado.jpg" alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent" />
                <Link
                  to="/about"
                  className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl bg-white/95 px-4 py-3 text-sm font-bold text-navy-900 backdrop-blur transition hover:bg-white"
                >
                  Learn how we work <ArrowRight className="h-4 w-4 text-royal-600" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {VALUE_PROPS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 100} className={i % 2 === 1 ? 'sm:mt-10' : ''}>
              <div className="card-lift group relative h-full overflow-hidden p-8">
                <span aria-hidden="true" className="pointer-events-none absolute right-6 top-5 select-none text-6xl font-extrabold leading-none tracking-tighter text-slate-100 transition-colors duration-500 group-hover:text-royal-100">
                  0{i + 1}
                </span>
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-royal-600 group-hover:to-cyan-500 group-hover:text-white group-hover:shadow-glow">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-navy-900">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">{text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who we serve                                                        */
/* ------------------------------------------------------------------ */

export function WhoWeServe() {
  return (
    <section className="bg-slate-50/70 py-20 sm:py-24">
      <div className="page-container">
        <SectionHeading
          eyebrow="Who we serve"
          title="Built for institutional and bulk buyers"
          intro="Government institutions, private companies, wholesalers and NGOs."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {AUDIENCES.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition-all duration-500 hover:-translate-y-1.5 hover:border-transparent hover:shadow-lift">
                <div className="absolute inset-0 -z-0 bg-gradient-to-br from-navy-900 to-navy-950 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="relative flex h-full flex-col">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600 transition-colors duration-500 group-hover:bg-white/10 group-hover:text-cyan-300">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-6 text-lg font-extrabold text-navy-900 transition-colors duration-500 group-hover:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 transition-colors duration-500 group-hover:text-slate-300">
                    {text}
                  </p>
                  <Link to="/order" className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-bold text-royal-600 transition-colors duration-500 group-hover:text-cyan-300">
                    Order now <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
