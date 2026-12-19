import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CalendarDays, CheckCircle2, ChevronDown, GraduationCap, HeartHandshake, MapPin, TrendingUp, Upload, Users, X } from 'lucide-react';
import { CONTAINER, PageHero, SectionHeading } from '../../components/PageBlocks.jsx';

const BENEFITS = [
  { icon: TrendingUp, title: 'Grow With the Company', desc: 'A fast-growing export business with room to take on responsibility early.' },
  { icon: GraduationCap, title: 'Training & Development', desc: 'On-the-job training in food safety, export compliance and international trade.' },
  { icon: HeartHandshake, title: 'Meaningful Work', desc: 'Your work directly supports smallholder incomes and Ethiopian export earnings.' },
  { icon: Users, title: 'Collaborative Teams', desc: 'Field, packhouse and office teams working closely towards shared shipment goals.' },
];

const TEAMS = [
  { name: 'Agronomy & Field', desc: 'Supporting outgrowers with planting plans, GAP training and harvest scheduling.' },
  { name: 'Packhouse & Quality', desc: 'Grading, packing, cold-chain control and food-safety compliance.' },
  { name: 'Export Operations', desc: 'Freight booking, documentation, customs and buyer coordination.' },
  { name: 'Sales & Finance', desc: 'Buyer relationships, contracts, trade finance and reporting.' },
];

const HIRING_STEPS = [
  { title: 'Apply Online', desc: 'Submit your CV and a short cover note for the role.' },
  { title: 'Screening', desc: 'HR reviews applications, usually within two weeks.' },
  { title: 'Interviews', desc: 'Meet the hiring manager; some roles include a practical task.' },
  { title: 'Offer & Onboarding', desc: 'Receive your offer and a structured first-month plan.' },
];
import { apiRequest } from '../../services/api.js';

// Must match the server's MAX_UPLOAD_MB (Vercel caps request bodies at 4.5 MB).
const MAX_CV_MB = 4;
const MAX_CV_BYTES = MAX_CV_MB * 1024 * 1024;

// Closing dates are calendar days, so format them in UTC to avoid shifting by a day.
const closingLabel = (date) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function CareersPage() {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDetails, setOpenDetails] = useState(null);
  const [selectedVacancy, setSelectedVacancy] = useState(null);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', coverNote: '', website: '' });
  const [cvFile, setCvFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    apiRequest('/api/public/vacancies')
      .then((res) => {
        setVacancies(res.vacancies || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!cvFile) {
      setError('Please attach your CV (PDF, DOC, or DOCX).');
      return;
    }
    if (cvFile.size > MAX_CV_BYTES) {
      setError(`Your CV is larger than ${MAX_CV_MB} MB. Please upload a smaller file.`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('fullName', form.fullName);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      fd.append('coverNote', form.coverNote);
      fd.append('website', form.website);
      fd.append('cv', cvFile);

      await apiRequest(`/api/public/careers/${selectedVacancy._id}/apply`, {
        method: 'POST',
        body: fd,
        isFormData: true,
      });
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-page">
      <PageHero
        badge="Careers"
        title="Join our agricultural"
        accent="export team"
        crumb="Careers"
        subtitle="Explore open positions across agronomy, packhouse quality and international trade logistics."
        image="/images/outgrower-farmers.jpg"
      >
        {vacancies.length > 0 && (
          <a href="#openings" className="btn-primary">
            View Open Positions ({vacancies.length})
          </a>
        )}
      </PageHero>

      {/* Why work here */}
      {vacancies.length > 0 && (
        <>
          <section className="py-20">
            <div className={CONTAINER}>
              <SectionHeading
                eyebrow="Life at Kasha Trading"
                title="Why build your career with us"
                intro="We are a growing team connecting Ethiopian farms to international buyers. The work is hands-on, varied and has a real impact on farming communities."
              />
              <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {BENEFITS.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal-50 text-royal-600">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Teams */}
          <section className="bg-navy-900 py-20 text-white">
            <div className={CONTAINER}>
              <SectionHeading dark eyebrow="Our Teams" title="Where you could work" />
              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {TEAMS.map((t) => (
                  <div key={t.name} className="rounded-2xl border border-navy-700 bg-navy-800/70 p-6">
                    <div className="font-bold">{t.name}</div>
                    <p className="mt-2 text-sm text-slate-300">{t.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <section id="openings" className="scroll-mt-24 bg-slate-50/70 py-20">
      <div className={CONTAINER}>
        <SectionHeading eyebrow="Open Positions" title="Current vacancies" />
        <div className="mt-10 space-y-5">
          {loading && <div className="h-40 animate-pulse rounded-3xl border border-slate-100 bg-white" />}
          {vacancies.map((vac) => {
            const expanded = openDetails === vac._id;
            return (
              <article key={vac._id} className="rounded-3xl border border-slate-100 bg-white p-7 shadow-card transition-shadow duration-300 hover:shadow-lift">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-royal-600">
                      <span className="rounded-full bg-royal-50 px-3 py-1">{vac.department}</span>
                      <span className="rounded-full bg-royal-50 px-3 py-1 text-royal-600">{vac.employmentType}</span>
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-navy-900">{vac.title}</h2>
                    <p className={`mt-1.5 whitespace-pre-line text-sm text-slate-600 ${expanded ? '' : 'line-clamp-2'}`}>{vac.description}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-royal-600" />
                        {vac.location}
                      </span>
                      {vac.closingDate && (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-royal-600" />
                          Apply by {closingLabel(vac.closingDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedVacancy(vac);
                      setSuccess(false);
                      setError('');
                      setCvFile(null);
                    }}
                    className="btn-primary shrink-0"
                  >
                    <Briefcase className="h-4 w-4" />
                    Apply Now
                  </button>
                </div>
                {expanded && vac.requirements?.length > 0 && (
                  <div className="mt-5 border-t border-slate-100 pt-5">
                    <h3 className="text-sm font-bold text-navy-900">Requirements</h3>
                    <ul className="mt-3 space-y-2">
                      {vac.requirements.map((item) => (
                        <li key={item} className="flex gap-2 text-sm text-slate-600">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-royal-600" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenDetails(expanded ? null : vac._id)}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal-600"
                >
                  {expanded ? 'Hide details' : 'View details'}
                  <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
              </article>
            );
          })}
          {!loading && vacancies.length === 0 && (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              There are no open positions right now. Check back soon.
            </div>
          )}
        </div>
      </div>
      </section>

      {/* Hiring process */}
      {vacancies.length > 0 && (
        <section className="py-20">
          <div className={CONTAINER}>
            <SectionHeading eyebrow="Hiring Process" title="What happens after you apply" />
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HIRING_STEPS.map((step, i) => (
                <li key={step.title} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-card">
                  <span className="text-xs font-extrabold tracking-widest text-royal-600">STEP 0{i + 1}</span>
                  <h3 className="mt-3 text-lg font-bold text-navy-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{step.desc}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-royal-50 p-8 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-navy-900">Don&apos;t see the right role?</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Send a general application through our contact page and we&apos;ll keep your CV on file for future openings.
                </p>
              </div>
              <Link to="/contact" className="btn-primary shrink-0">
                Contact HR
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Application Modal */}
      {selectedVacancy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setSelectedVacancy(null)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>

            {success ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-royal-600" />
                <h3 className="mt-4 text-2xl font-bold text-navy-900">Application Submitted</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Thank you for applying for {selectedVacancy.title}. Our HR team will review your CV.
                </p>
                <button type="button" onClick={() => setSelectedVacancy(null)} className="btn-primary mt-6">
                  Close
                </button>
              </div>
            ) : (
              <>
                <span className="pill-badge">ONLINE APPLICATION</span>
                <h3 className="mt-3 text-xl font-extrabold text-navy-900">{selectedVacancy.title}</h3>

                {error && <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</div>}

                <form onSubmit={handleApply} className="mt-5 space-y-4">
                  <input
                    type="text"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="hidden"
                    tabIndex={-1}
                  />
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                    <input
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Email *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Phone *</label>
                      <input
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Upload CV (PDF/DOC/DOCX, max {MAX_CV_MB}MB) *</label>
                    <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-royal-200 bg-slate-50/70 px-4 py-4 text-xs font-semibold text-royal-600 hover:bg-royal-50">
                      <Upload className="h-4 w-4" />
                      {cvFile ? cvFile.name : 'Choose CV file'}
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                      />
                    </label>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700">Cover Note</label>
                    <textarea
                      rows={3}
                      value={form.coverNote}
                      onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting...' : 'Submit Application'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
