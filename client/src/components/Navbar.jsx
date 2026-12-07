import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, Sprout, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

export default function Navbar() {
  const { lang, switchLang, t } = useI18n();
  const { settings, openRfq } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/services', label: t.nav.services },
    { to: '/projects', label: t.nav.projects },
    { to: '/products', label: t.nav.products },
    { to: '/quality', label: t.nav.quality },
    { to: '/about', label: t.nav.about },
    { to: '/news', label: t.nav.news },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/careers', label: t.nav.careers },
  ];

  const brandName = (settings?.companyName || 'Kasha Trading').replace(/\s*\[Placeholder\]/i, '');
  const parts = brandName.split(' ');
  const firstWord = parts[0] || 'Kasha';
  const restWords = parts.slice(1).join(' ') || 'Trading';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="page-container flex items-center justify-between py-4">
        {/* Brand / Logo (StratosGroup style) */}
        <Link to="/" className="group flex items-center gap-2.5">
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt={brandName} className="h-9 w-9 rounded-xl object-contain" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-cyan-400 shadow-sm ring-1 ring-royal-500/20 transition-transform group-hover:scale-105">
              <Sprout className="h-5 w-5" />
            </div>
          )}
          <div className="leading-none">
            <span className="text-lg font-extrabold tracking-tight text-navy-900">
              {firstWord}{' '}
              <span className="text-royal-600">{restWords}</span>
            </span>
            <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Logo Pending
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-4 xl:flex 2xl:gap-7">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive ? 'font-semibold text-royal-600' : 'text-slate-600 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 xl:flex">
          <button
            type="button"
            onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-royal-200 hover:text-royal-600"
            title="Switch Language (English / Amharic)"
          >
            <Globe className="h-3.5 w-3.5 text-royal-600" />
            {lang === 'en' ? 'EN / አማ' : 'አማ / EN'}
          </button>

          <button type="button" onClick={() => openRfq()} className="btn-primary px-6 py-2.5">
            {t.nav.requestQuote}
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 xl:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-royal-50 font-semibold text-royal-600' : 'text-slate-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-medium ${
                  isActive ? 'bg-royal-50 font-semibold text-royal-600' : 'text-slate-700'
                }`
              }
            >
              {t.nav.contact}
            </NavLink>
            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
                className="btn-outline flex-1 py-2 text-xs"
              >
                <Globe className="h-3.5 w-3.5" />
                {lang === 'en' ? 'Amharic (አማ)' : 'English (EN)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openRfq();
                }}
                className="btn-primary flex-1 py-2 text-xs"
              >
                {t.nav.requestQuote}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
