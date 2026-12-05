import { Award, Compass, HeartHandshake, Target } from 'lucide-react';
import { useSite } from '../../context/SiteContext.jsx';

export default function AboutPage() {
  const { settings } = useSite();
  const about = settings?.about || {};

  return (
    <div className="bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="pill-badge">ABOUT OUR COMPANY</span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-navy-900">
          Connecting Ethiopian Growers to Global Markets
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">{about.story}</p>

        {/* Editorial Farm Banner */}
        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-navy-900 shadow-card">
          <div className="grid items-center lg:grid-cols-12">
            <img
              src="/images/outgrower-farmers.jpg"
              alt="Ethiopian smallholder farmers and agronomist"
              className="aspect-[16/10] h-full w-full object-cover lg:col-span-7"
            />
            <div className="p-8 text-white lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                RIFT VALLEY & HIGHLAND NETWORK
              </span>
              <h2 className="mt-2 text-2xl font-extrabold">Built on Direct Grower Partnerships</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300/85">
                Our agronomy and packhouse teams work side-by-side with partner cooperatives to ensure export-grade
                harvest maturity, clean handling, and reliable seasonal volume.
              </p>
            </div>
          </div>
        </div>

        {/* Mission, Vision, Values */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
            <Target className="h-7 w-7 text-royal-600" />
            <h2 className="mt-4 text-xl font-bold text-navy-900">Our Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{about.mission}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
            <Compass className="h-7 w-7 text-royal-600" />
            <h2 className="mt-4 text-xl font-bold text-navy-900">Our Vision</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{about.vision}</p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
            <HeartHandshake className="h-7 w-7 text-royal-600" />
            <h2 className="mt-4 text-xl font-bold text-navy-900">Core Values</h2>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {(about.values || []).map((val, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-royal-600" />
                  {val}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Leadership */}
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold text-navy-900">Leadership Team [Placeholder]</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {(about.leadership || []).map((leader, idx) => (
              <div key={idx} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-card">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-lg font-extrabold text-royal-600">
                  {leader.name?.[0] || 'L'}
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy-900">{leader.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-royal-600">{leader.role}</p>
                <p className="mt-2 text-sm text-slate-600">{leader.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Milestones */}
        <div className="mt-16 rounded-3xl bg-navy-900 p-8 text-white sm:p-10">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
            <Award className="h-4 w-4" />
            MILESTONES [SAMPLE]
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {(about.milestones || []).map((m, idx) => (
              <div key={idx} className="rounded-2xl border border-navy-700 bg-royal-600/60 p-5">
                <span className="text-sm font-extrabold text-cyan-400">{m.year}</span>
                <h3 className="mt-1 text-lg font-bold">{m.title}</h3>
                <p className="mt-2 text-sm text-slate-300/80">{m.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
