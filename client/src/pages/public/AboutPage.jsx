import { Link } from 'react-router-dom';
import { ArrowRight, Award, Compass, HeartHandshake, Target, Users } from 'lucide-react';
import { verifiedFigures } from '../../utils/figures.js';
import { useSite } from '../../context/SiteContext.jsx';
import { CONTAINER, CtaBand, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';
import { VALUE_PROPS } from '../../data/company.js';

export default function AboutPage() {
  const { settings } = useSite();
  const about = settings?.about || {};
  const figures = settings?.keyFigures || [];
  const companyName = settings?.companyName || 'Kasha Forest General Trading P.L.C.';

  return (
    <div className="bg-page">
      <PageHero
        badge="About Our Company"
        title="About"
        accent="Kasha Forest"
        crumb="About Us"
        subtitle="A general trading company based in Addisugebeya, Addis Ababa."
        image="/images/outgrower-farmers.jpg"
        stats={verifiedFigures(figures).slice(0, 4)}
      />

      {/* Story */}
      <section className="py-20">
        <div className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2`}>
          <div>
            <SectionHeading eyebrow="Who We Are" title="A dependable procurement partner" />
            <div className="text-justify-prose mt-6 space-y-4 text-base leading-relaxed text-slate-600">
              <p>{about.story}</p>
            </div>
            <Link to="/services" className="btn-primary mt-8">
              Explore Our Services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src="/images/hero-farm.jpg" alt="" className="h-full w-full rounded-3xl object-cover shadow-card" />
            <div className="grid gap-4">
              <img src="/images/packhouse-coldchain.jpg" alt="" className="aspect-square w-full rounded-3xl object-cover shadow-card" />
              <img src="/images/cargo-logistics.jpg" alt="" className="aspect-square w-full rounded-3xl object-cover shadow-card" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="bg-slate-50/70 py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="What Drives Us" title="Mission, vision and values" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <Target className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Our Mission</h3>
              <p className="text-justify-prose mt-2 text-sm leading-relaxed text-slate-600">{about.mission}</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <Compass className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Our Vision</h3>
              <p className="text-justify-prose mt-2 text-sm leading-relaxed text-slate-600">{about.vision}</p>
            </div>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
              <HeartHandshake className="h-8 w-8 text-royal-600" />
              <h3 className="mt-5 text-xl font-bold text-navy-900">Core Values</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {(about.values || []).map((val) => (
                  <li key={val} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-royal-600" />
                    {val}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading
            eyebrow="Why Work With Us"
            title="What makes us different"
            intro="Reliability, quality standards and bulk order capability."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {VALUE_PROPS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:border-royal-200 hover:shadow-soft">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      {about.milestones?.length > 0 && (
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Our Journey" title="Milestones" />
          <ol className="relative mt-12 grid gap-8 md:grid-cols-3">
            <div className="absolute left-0 right-0 top-6 hidden h-0.5 bg-royal-100 md:block" />
            {about.milestones.map((m) => (
              <li key={m.year + m.title} className="relative">
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-royal-600 text-white shadow-pill">
                  <Award className="h-5 w-5" />
                </div>
                <div className="mt-5 text-sm font-extrabold text-royal-600">{m.year}</div>
                <h3 className="mt-1 text-lg font-bold text-navy-900">{m.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      )}

      {/* Leadership */}
      {about.leadership?.length > 0 && (
      <section className="py-20">
        <div className={CONTAINER}>
          <SectionHeading eyebrow="Our People" title="Leadership team" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {about.leadership.map((leader, idx) => (
              <div key={idx} className="rounded-3xl border border-slate-100 bg-white p-7 shadow-card">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{leader.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">{leader.role}</p>
                <p className="mt-2 text-sm text-slate-600">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      <CtaBand />
    </div>
  );
}
