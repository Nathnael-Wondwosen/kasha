import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, FileText, Loader2, Newspaper, Palette, ShieldCheck, Sprout, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { inputCls } from './ui.jsx';

/* Demo credentials are only offered while developing locally, never in a production build. */
const DEV = import.meta.env.DEV;

const AREAS = [
  { icon: FileText, title: 'Quote requests', text: 'Track every enquiry from new to won.' },
  { icon: Newspaper, title: 'News & catalogue', text: 'Publish updates and keep products current.' },
  { icon: Users, title: 'Careers & team', text: 'Vacancies, applicants and staff roles.' },
  { icon: Palette, title: 'Appearance', text: 'Colours, fonts and shape, previewed live.' },
];

export default function AdminLoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEV ? 'admin@kasha-placeholder.com' : '');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative isolate hidden overflow-hidden bg-navy-950 p-12 text-white lg:flex lg:flex-col">
        <img src="/images/packhouse-coldchain.jpg" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-navy-950 via-navy-950/90 to-royal-900/60" />
        <div className="bg-grid-pattern absolute inset-0 -z-10 opacity-60" />
        <Link to="/" className="flex items-center gap-2.5 self-start">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-600"><Sprout className="h-5 w-5" /></span>
          <span className="font-display text-lg font-bold">Kasha Trading</span>
        </Link>

        <div className="flex flex-1 flex-col justify-center py-12">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Staff workspace
            </span>
            <h1 className="mt-5 text-[2rem] font-extrabold leading-[1.15] tracking-tight xl:text-[2.375rem]">
              Manage the website, <span className="text-cyan-300">quotes and people</span> in one place.
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-300">
              One dashboard for the whole export desk, with access based on each person’s role.
            </p>

            <ul className="mt-10 grid gap-3 sm:grid-cols-2">
              {AREAS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-300/10 text-cyan-300 ring-1 ring-cyan-300/20">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-white">{title}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-slate-400">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-slate-400">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-cyan-300" /> Staff only. Every change is recorded in the activity log.
          </span>
          <span className="hidden xl:inline">© {new Date().getFullYear()} Kasha Trading</span>
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-10 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-royal-600 text-white"><Sprout className="h-5 w-5" /></span>
            <span className="font-display text-lg font-bold text-navy-900">Kasha Trading</span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-navy-900">Sign in</h2>
          <p className="mt-1.5 text-sm text-slate-500">Use your staff email and password.</p>

          {error && (
            <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-[13px] font-medium text-slate-700">Email</label>
              <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} h-11`} />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-[13px] font-medium text-slate-700">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputCls} h-11 pr-11`}
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-navy-900" aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-royal-600 text-sm font-semibold text-white shadow-sm transition hover:bg-royal-700 disabled:opacity-60">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
            </button>
          </form>

          {DEV && (
            <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Local development:</span> seeded accounts use the passwords from <code className="font-mono">server/src/seed/seed.js</code>.
            </div>
          )}

          <Link to="/" className="mt-10 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
