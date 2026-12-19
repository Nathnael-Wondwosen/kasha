import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Globe, Mail, Menu, Phone, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';
import { useSite } from '../context/SiteContext.jsx';
import { useScrolled } from './Motion.jsx';
import { useAppliedTheme } from '../theme/useAppliedTheme.js';
import { resolveTopBar } from '../utils/topBar.js';
import BrandLogo from './BrandLogo.jsx';

export default function Navbar() {
  const { lang, switchLang, t } = useI18n();
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const scrolled = useScrolled(16);
  const { pathname } = useLocation();
  const { heroStyle } = useAppliedTheme();

  // Every public page opens on a dark hero: the bar is transparent with light text there,
  // and becomes a plain white bar once the page scrolls (or the mobile menu opens).
  // The "split" homepage hero is light, so the bar starts solid there.
  const lightHero = pathname === '/' && heroStyle === 'split';
  const solid = scrolled || mobileOpen || lightHero;

  const primary = [
    { to: '/', label: t.nav.home },
    { to: '/about', label: t.nav.about },
    { to: '/products', label: t.nav.products },
    { to: '/services', label: t.nav.services },
    { to: '/projects', label: t.nav.projects },
    { to: '/contact', label: t.nav.contact },
  ];
  const more = [
    { to: '/news', label: t.nav.news },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/careers', label: t.nav.careers },
  ];
  const moreActive = more.some((m) => pathname.startsWith(m.to));

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen && !moreOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setMoreOpen(false);
      }
    };
    const onDown = (e) => {
      if (moreOpen && moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [mobileOpen, moreOpen]);


  const brandName = (settings?.companyName || 'Kasha Trading').replace(/\s*\[Placeholder\]/i, '');
  const words = brandName.split(' ');
  const shortName = words.slice(0, 2).join(' ');
  const restName = words.slice(2).join(' ');
  const contacts = settings?.contacts || {};
  const topBar = resolveTopBar(settings?.topBar, contacts);

  const linkClass = (isActive) =>
    `relative whitespace-nowrap py-2 text-sm font-medium transition-colors ${
      solid
        ? isActive
          ? 'text-navy-900'
          : 'text-slate-600 hover:text-navy-900'
        : isActive
          ? 'text-white'
          : 'text-white/75 hover:text-white'
    }`;
  const underline = (isActive) =>
    `absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full transition-opacity ${
      solid ? 'bg-royal-600' : 'bg-white'
    } ${isActive ? 'opacity-100' : 'opacity-0'}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid ? 'border-b border-slate-200 bg-header/95 backdrop-blur-md' : 'border-b border-white/10 bg-transparent'
      }`}
    >
      {/* Contact strip (Admin → Settings → Top bar). Tablet and up; folds away once the page scrolls. */}
      {topBar.enabled && (
        <div
          className={`hidden overflow-hidden bg-navy-950 text-slate-300 transition-[max-height,opacity] duration-300 md:block ${
            scrolled || mobileOpen ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'
          }`}
          aria-hidden={scrolled || undefined}
        >
          <div className="page-container flex h-9 items-center justify-between gap-6 text-[13px]">
            {[topBar.left, topBar.right].map((items, col) => (
              <ul key={col} className={`flex min-w-0 items-center gap-6 ${col ? 'justify-end' : ''}`}>
                {items.map(({ type, text, href, icon: Icon, label }, i) => {
                  const inner = (
                    <>
                      <Icon className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                      <span className="truncate">{text}</span>
                    </>
                  );
                  return (
                    <li key={`${type}-${i}`} className="flex min-w-0 items-center">
                      {href ? (
                        <a
                          href={href}
                          {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="flex min-w-0 items-center gap-2 transition-colors hover:text-white"
                          aria-label={`${label}: ${text}`}
                          tabIndex={scrolled ? -1 : undefined}
                        >
                          {inner}
                        </a>
                      ) : (
                        <span className="flex min-w-0 items-center gap-2">{inner}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </div>
      )}

      <div className="page-container flex h-[72px] items-center justify-between gap-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={`${brandName} home`}>
          <BrandLogo className="h-10 w-10" />
          <span className="flex flex-col leading-tight">
            <span className={`font-display text-[17px] font-extrabold tracking-tight ${solid ? 'text-navy-900' : 'text-white'}`}>{shortName}</span>
            {restName && <span className={`text-[11px] font-medium ${solid ? 'text-slate-500' : 'text-white/70'}`}>{restName}</span>}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 xl:flex 2xl:gap-8" aria-label="Main">
          {primary.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => linkClass(isActive)}>
              {({ isActive }) => (
                <>
                  {item.label}
                  <span className={underline(isActive)} />
                </>
              )}
            </NavLink>
          ))}
          <div
            ref={moreRef}
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              className={`${linkClass(moreActive)} inline-flex items-center gap-1`}
            >
              {t.nav.more || 'More'}
              <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              <span className={underline(moreActive)} />
            </button>
            {moreOpen && (
              <div className="absolute right-0 top-full pt-3">
                <div className="animate-drawer-in w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lift">
                  {more.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          isActive ? 'bg-slate-50 text-navy-900' : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Desktop actions */}
        <div className="hidden shrink-0 items-center gap-5 xl:flex">
          <button
            type="button"
            onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              solid ? 'text-slate-600 hover:text-navy-900' : 'text-white/75 hover:text-white'
            }`}
            title={lang === 'en' ? 'Switch to Amharic' : 'Switch to English'}
          >
            <Globe className="h-4 w-4" />
            {lang === 'en' ? 'EN' : 'አማ'}
          </button>
          <Link to="/order" className={`rounded-[var(--btn-radius)] px-5 py-2.5 text-sm font-semibold transition-colors ${solid ? 'bg-btn text-btn-text hover:bg-btn-hover' : 'bg-white text-navy-950'}`}>
            {t.nav.order}
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors xl:hidden ${
            solid ? 'text-navy-900 hover:bg-slate-100' : 'text-white hover:bg-white/10'
          }`}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[72px] -z-10 bg-navy-950/40 xl:hidden"
          />
          <div className="animate-drawer-in max-h-[calc(100svh-72px)] overflow-y-auto border-t border-slate-100 bg-header xl:hidden">
            <nav className="page-container py-3" aria-label="Mobile">
              {[...primary, ...more].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between border-b border-slate-100 py-3.5 text-[15px] font-medium last:border-0 ${
                      isActive ? 'text-royal-700' : 'text-navy-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="page-container border-t border-slate-100 pb-6 pt-5">
              <Link to="/order" className="block w-full rounded-[var(--btn-radius)] bg-btn py-3.5 text-center text-sm font-semibold text-btn-text hover:bg-btn-hover">
                {t.nav.order}
              </Link>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
                <button
                  type="button"
                  onClick={() => switchLang(lang === 'en' ? 'am' : 'en')}
                  className="inline-flex items-center gap-2 font-medium text-navy-900"
                >
                  <Globe className="h-4 w-4 text-royal-600" />
                  {lang === 'en' ? 'አማርኛ' : 'English'}
                </button>
                <div className="flex flex-col gap-1.5 text-right">
                  {contacts.email && (
                    <a href={`mailto:${contacts.email}`} className="inline-flex items-center justify-end gap-2 hover:text-royal-600">
                      <Mail className="h-4 w-4" /> {contacts.email}
                    </a>
                  )}
                  {contacts.phone && (
                    <span className="inline-flex items-center justify-end gap-2">
                      <Phone className="h-4 w-4" /> {contacts.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
