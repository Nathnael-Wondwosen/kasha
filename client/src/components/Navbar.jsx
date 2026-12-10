import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, Globe, Mail, Menu, Phone, Sprout, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useScrolled } from './Motion.jsx';

export default function Navbar() {
  const { lang, switchLang, t } = useI18n();
  const { settings, openRfq } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrolled(24);
  const { pathname } = useLocation();
  const progressRef = useRef(null);

  // Every public page opens on a dark hero, so the bar is transparent until the user scrolls
  // (or opens the mobile menu), then becomes a frosted white bar.
  const solid = scrolled || mobileOpen;
  // The home hero is light; inner pages open on a dark banner.
  const lightHero = pathname === '/';
  const onDark = !solid && !lightHero;

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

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
  const contacts = settings?.contacts || {};

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        solid
          ? 'border-b border-slate-200/70 bg-white/85 shadow-[0_8px_30px_-12px_rgba(11,22,44,0.18)] backdrop-blur-xl'
          : lightHero
            ? 'border-b border-transparent bg-transparent'
            : 'border-b border-white/10 bg-gradient-to-b from-navy-950/70 to-transparent'
      }`}
    >
      <div
        className={`page-container flex items-center justify-between transition-all duration-500 ${
          solid ? 'h-[68px]' : 'h-[76px] lg:h-[84px]'
        }`}
      >
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3" aria-label={`${brandName} home`}>
          {settings?.logoUrl ? (
            <img src={settings.logoUrl} alt={brandName} className="h-10 w-10 rounded-xl object-contain" />
          ) : (
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 text-cyan-300 shadow-lg ring-1 ring-cyan-400/30 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
              <Sprout className="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-leaf-400 ring-2 ring-navy-950" />
            </span>
          )}
          <span className="leading-none">
            <span
              className={`block text-lg font-extrabold tracking-tight transition-colors ${
                onDark ? 'text-white' : 'text-navy-900'
              }`}
            >
              {firstWord} <span className={onDark ? 'text-cyan-300' : 'text-royal-600'}>{restWords}</span>
            </span>
            <span
              className={`mt-1 block text-[9px] font-bold uppercase tracking-[0.22em] transition-colors ${
                onDark ? 'text-white/55' : 'text-slate-400'
              }`}
            >
              Fresh Produce · Ethiopia
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative rounded-full px-3 py-2 text-[13.5px] font-semibold transition-colors 2xl:px-4 ${
                  !onDark
                    ? isActive
                      ? 'text-royal-700'
                      : 'text-slate-600 hover:text-navy-900'
                    : isActive
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  <span
                    className={`absolute inset-x-3 -bottom-0.5 h-[2px] origin-center rounded-full bg-gradient-to-r from-royal-500 to-cyan-400 transition-transform duration-300 2xl:inset-x-4 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 xl:flex">
          <button
            type="button"
            onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
              !onDark
                ? 'border-slate-200 bg-white text-slate-700 hover:border-royal-200 hover:text-royal-600'
                : 'border-white/20 bg-white/5 text-white backdrop-blur-md hover:border-cyan-300/60 hover:bg-white/10'
            }`}
            title="Switch Language (English / Amharic)"
          >
            <Globe className={`h-3.5 w-3.5 ${onDark ? 'text-cyan-300' : 'text-royal-600'}`} />
            {lang === 'en' ? 'EN / አማ' : 'አማ / EN'}
          </button>

          <button type="button" onClick={() => openRfq()} className="btn-glow group px-5 py-2.5">
            {t.nav.requestQuote}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className={`flex h-11 w-11 items-center justify-center rounded-xl transition xl:hidden ${
            onDark ? 'border border-white/20 bg-white/5 text-white backdrop-blur-md' : 'text-navy-900 hover:bg-slate-100'
          }`}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Scroll progress */}
      <span
        ref={progressRef}
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-royal-600 via-cyan-400 to-leaf-400 transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[68px] -z-10 bg-navy-950/40 backdrop-blur-sm xl:hidden"
          />
          <div className="animate-drawer-in max-h-[calc(100svh-68px)] overflow-y-auto border-t border-slate-100 bg-white xl:hidden">
            <nav className="page-container grid gap-1 py-5 sm:grid-cols-2" aria-label="Mobile">
              {[...navItems, { to: '/contact', label: t.nav.contact }].map((item, i) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  style={{ animationDelay: `${i * 30}ms` }}
                  className={({ isActive }) =>
                    `animate-fade-up flex items-center justify-between rounded-2xl px-4 py-3 text-[15px] font-semibold transition ${
                      isActive ? 'bg-royal-50 text-royal-700' : 'text-navy-900 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                </NavLink>
              ))}
            </nav>
            <div className="page-container border-t border-slate-100 pb-6 pt-5">
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openRfq();
                  }}
                  className="btn-glow flex-1"
                >
                  {t.nav.requestQuote} <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
                  className="btn-outline flex-1"
                >
                  <Globe className="h-4 w-4 text-royal-600" />
                  {lang === 'en' ? 'Amharic (አማ)' : 'English (EN)'}
                </button>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500">
                {contacts.email && (
                  <a href={`mailto:${contacts.email}`} className="inline-flex items-center gap-2 hover:text-royal-600">
                    <Mail className="h-4 w-4 text-royal-600" /> {contacts.email}
                  </a>
                )}
                {contacts.phone && (
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4 text-royal-600" /> {contacts.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
