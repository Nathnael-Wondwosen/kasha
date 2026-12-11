import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  ChevronDown,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Package,
  Palette,
  Settings,
  Sprout,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { apiRequest } from '../../services/api.js';
import { fontStack } from '../../theme/themeOptions.js';
import { buildThemeVars } from '../../theme/themeEngine.js';
import { Avatar, FeedbackProvider, ROLE_LABELS, cx, useFeedback } from './ui.jsx';
import Overview from './sections/Overview.jsx';
import Quotes from './sections/Quotes.jsx';
import Messages from './sections/Messages.jsx';
import Catalogue from './sections/Catalogue.jsx';
import Careers from './sections/Careers.jsx';
import UsersSection from './sections/Users.jsx';
import SettingsSection from './sections/Settings.jsx';
import Appearance from './sections/Appearance.jsx';
import ActivityLog from './sections/ActivityLog.jsx';
import NewsManager from './NewsManager.jsx';

/** Navigation, grouped. `badge` names a count from /api/admin/overview. Super admins see everything. */
const NAV = [
  { group: null, items: [{ id: 'overview', label: 'Dashboard', icon: LayoutDashboard, roles: ['content_editor', 'sales', 'hr'] }] },
  {
    group: 'Sales',
    items: [
      { id: 'quotes', label: 'Quote requests', icon: FileText, roles: ['sales'], badge: 'newQuotes' },
      { id: 'messages', label: 'Messages', icon: Inbox, roles: ['sales', 'content_editor'], badge: 'unreadMessages' },
    ],
  },
  {
    group: 'Content',
    items: [
      { id: 'news', label: 'News', icon: Newspaper, roles: ['content_editor'] },
      { id: 'catalogue', label: 'Products', icon: Package, roles: ['content_editor'] },
    ],
  },
  {
    group: 'People',
    items: [
      { id: 'careers', label: 'Careers', icon: Briefcase, roles: ['hr'], badge: 'recentApplications' },
      { id: 'users', label: 'Users & roles', icon: Users, roles: [] },
    ],
  },
  {
    group: 'Website',
    items: [
      { id: 'appearance', label: 'Appearance', icon: Palette, roles: ['content_editor'] },
      { id: 'settings', label: 'Settings', icon: Settings, roles: ['content_editor'] },
      { id: 'activity', label: 'Activity log', icon: Activity, roles: [] },
    ],
  },
];
const ALL_ITEMS = NAV.flatMap((g) => g.items);
const allowed = (item, role) => role === 'super_admin' || item.roles.includes(role);

function Sidebar({ user, active, counts, onNavigate, onClose }) {
  return (
    <div className="flex h-full flex-col bg-navy-950 text-slate-300">
      <div className="flex h-16 items-center justify-between gap-3 px-5">
        <Link to="/admin" onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-royal-600 text-white">
            <Sprout className="h-4 w-4" />
          </span>
          <span className="font-display text-[15px] font-bold text-white">Kasha Admin</span>
        </Link>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Admin">
        {NAV.map(({ group, items }) => {
          const visible = items.filter((i) => allowed(i, user.role));
          if (!visible.length) return null;
          return (
            <div key={group || 'main'}>
              {group && <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group}</div>}
              <ul className="space-y-0.5">
                {visible.map((item) => {
                  const Icon = item.icon;
                  const isActive = active === item.id;
                  const count = item.badge ? counts?.[item.badge] : 0;
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/admin/${item.id}`}
                        onClick={onNavigate}
                        aria-current={isActive ? 'page' : undefined}
                        className={cx(
                          'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                          isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white',
                        )}
                      >
                        {isActive && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-cyan-400" aria-hidden="true" />}
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {count > 0 && (
                          <span className="rounded-md bg-royal-600 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">{count > 99 ? '99+' : count}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-4 w-4" strokeWidth={1.75} /> View website
        </a>
      </div>
    </div>
  );
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  const name = user.name.replace(/\s*\[.*?\]/g, '');
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-slate-100" aria-expanded={open}>
        <Avatar name={name} size="sm" />
        <span className="hidden text-left sm:block">
          <span className="block text-[13px] font-semibold leading-tight text-navy-900">{name}</span>
          <span className="block text-[11px] leading-tight text-slate-500">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className="h-4 w-4 text-slate-400" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          <div className="border-b border-slate-100 px-3 py-2">
            <div className="truncate text-sm font-semibold text-navy-900">{name}</div>
            <div className="truncate text-xs text-slate-500">{user.email}</div>
          </div>
          <button type="button" onClick={onLogout} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-red-600">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

function DashboardShell() {
  const { user, loading, logout } = useAuth();
  const { refreshBootstrap } = useSite();
  const { notify } = useFeedback();
  const { section } = useParams();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overview, setOverview] = useState(null);

  const loadOverview = useCallback(() => {
    apiRequest('/api/admin/overview', { auth: true }).then(setOverview).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) loadOverview();
  }, [user, section, loadOverview]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-royal-600" aria-label="Loading" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  const first = ALL_ITEMS.find((i) => allowed(i, user.role));
  const activeId = section || first.id;
  const item = ALL_ITEMS.find((i) => i.id === activeId);
  if (!item || !allowed(item, user.role)) return <Navigate to={`/admin/${first.id}`} replace />;

  const props = { user, notify, refreshCounts: loadOverview, refreshBootstrap, go: (id) => navigate(`/admin/${id}`) };
  const pages = {
    overview: <Overview {...props} overview={overview} />,
    quotes: <Quotes {...props} />,
    messages: <Messages {...props} />,
    news: <NewsManager notify={notify} />,
    catalogue: <Catalogue {...props} />,
    careers: <Careers {...props} />,
    users: <UsersSection {...props} />,
    appearance: <Appearance {...props} />,
    settings: <SettingsSection {...props} />,
    activity: <ActivityLog {...props} />,
  };
  const group = NAV.find((g) => g.items.includes(item))?.group;

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">
        <Sidebar user={user} active={activeId} counts={overview?.counts} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="relative h-full w-[272px] max-w-[85vw] shadow-2xl">
            <Sidebar user={user} active={activeId} counts={overview?.counts} onNavigate={() => setMobileOpen(false)} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button type="button" onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <nav className="flex min-w-0 flex-1 items-center gap-2 text-sm" aria-label="Breadcrumb">
            <span className="hidden text-slate-400 sm:inline">{group || 'Admin'}</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="truncate font-semibold text-navy-900">{item.label}</span>
          </nav>
          <UserMenu
            user={user}
            onLogout={() => {
              logout();
              navigate('/admin/login');
            }}
          />
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{pages[activeId]}</main>
      </div>
    </div>
  );
}

/* The dashboard keeps a neutral, fixed typeface and shape whatever fonts the website theme uses;
   only the brand colours carry over. */
const ADMIN_TYPE = {
  '--font-sans': fontStack('inter'),
  '--font-display': fontStack('inter'),
  '--fw-semibold': '560',
  '--fw-bold': '600',
  '--fw-extrabold': '640',
  '--tracking-tight': '-0.015em',
  '--tracking-tighter': '-0.025em',
  '--radius-scale': '1',
  '--btn-radius': '0.5rem',
};

/**
 * The dashboard keeps the brand colours but ignores the site's custom surfaces, text colours and neutral tone,
 * so it stays readable whatever palette is published in Appearance.
 */
function useAdminStyle() {
  const { settings } = useSite();
  const theme = settings?.theme;
  return useMemo(() => {
    const vars = buildThemeVars({ ...theme, neutral: 'slate', colors: {} });
    const roles = Object.fromEntries(Object.entries(vars).filter(([k]) => k.startsWith('--c-') || k.startsWith('--slate-')));
    return { ...roles, ...ADMIN_TYPE };
  }, [theme]);
}

export default function AdminDashboard() {
  const style = useAdminStyle();
  return (
    <div style={style} className="min-h-screen bg-slate-50 font-sans">
      <FeedbackProvider>
        <DashboardShell />
      </FeedbackProvider>
    </div>
  );
}
