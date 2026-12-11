import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp, Mail, MapPin, Phone, Send, Sprout } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

const COMPANY_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Export & Sourcing Services' },
  { to: '/quality', label: 'Quality & Cold Chain' },
  { to: '/projects', label: 'Farms & Supply Programmes' },
  { to: '/news', label: 'News & Harvest Updates' },
  { to: '/gallery', label: 'Photo Gallery' },
];

const BUYER_LINKS = [
  { to: '/products', label: 'Export Catalogue' },
  { to: '/products#calendar', label: 'Seasonal Calendar' },
  { to: '/careers', label: 'Careers & Vacancies' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/legal', label: 'Privacy Policy & Terms' },
];

function FooterLinks({ title, links, extra }) {
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-footer-accent">{title}</h4>
      <ul className="mt-5 space-y-3 text-sm">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="group inline-flex items-center text-footer-muted transition hover:text-footer-heading">
              <span className="mr-0 h-px w-0 bg-footer-accent transition-all duration-300 group-hover:mr-2 group-hover:w-3" />
              {l.label}
            </Link>
          </li>
        ))}
        {extra}
      </ul>
    </div>
  );
}

export default function Footer() {
  const { settings, openRfq } = useSite();
  const contacts = settings?.contacts || {};
  const companyName = settings?.companyName || 'Kasha Trading';
  const brandName = companyName.replace(/\s*\[Placeholder\]/i, '');

  return (
    <footer className="relative isolate overflow-hidden site-footer bg-footer text-footer-text">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent" />
      <div className="bg-grid-pattern absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="absolute -left-32 -top-32 -z-10 h-96 w-96 rounded-full bg-royal-600/15 blur-[120px]" />

      <div className="page-container pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="space-y-6 lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-900 text-footer-accent ring-1 ring-cyan-400/30">
                <Sprout className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-footer-heading">{brandName}</span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-footer-muted">
              {settings?.tagline || 'Ethiopian Fresh Produce & Agricultural Exports.'} Sourced at the farm gate, graded
              in our packhouse and shipped cold to buyers worldwide.
            </p>
            <button type="button" onClick={() => openRfq()} className="btn-glow group px-6 py-3">
              Request a Quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="lg:col-span-3 lg:pl-6">
            <FooterLinks title="Company" links={COMPANY_LINKS} />
          </div>

          <div className="lg:col-span-2">
            <FooterLinks
              title="Buyer Resources"
              links={BUYER_LINKS}
              extra={
                <li>
                  <Link to="/admin" className="font-semibold text-footer-accent transition hover:opacity-80">
                    Staff Admin Portal →
                  </Link>
                </li>
              }
            />
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-footer-accent">Export Desk</h4>
            <ul className="mt-5 grid gap-3 text-sm">
              {[
                { icon: MapPin, text: contacts.address || 'Addis Ababa, Ethiopia [Placeholder]' },
                {
                  icon: Phone,
                  text: contacts.phone || '+251 11 000 0000',
                  href: contacts.phone ? `tel:${contacts.phone.replace(/[^\d+]/g, '')}` : undefined,
                },
                {
                  icon: Mail,
                  text: contacts.email || 'exports@kasha-placeholder.com',
                  href: `mailto:${contacts.email || 'exports@kasha-placeholder.com'}`,
                },
                { icon: Send, text: `WhatsApp / Telegram: ${contacts.telegram || '@kasha_trading_placeholder'}` },
              ].map(({ icon: Icon, text, href }) => {
                const inner = (
                  <>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-footer-heading/5 text-footer-accent ring-1 ring-footer-heading/10 transition group-hover:bg-cyan-400/15">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="pt-2 text-footer-muted transition group-hover:text-footer-heading">{text}</span>
                  </>
                );
                return (
                  <li key={text}>
                    {href ? (
                      <a href={href} className="group flex items-start gap-3">
                        {inner}
                      </a>
                    ) : (
                      <div className="group flex items-start gap-3">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-footer-heading/10 pt-8 text-xs text-footer-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {companyName}. All rights reserved.
          </p>
          <p className="text-center">Placeholder figures & certificates shown pending company verification.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group inline-flex items-center gap-2 rounded-full border border-footer-heading/15 px-4 py-2 font-semibold text-footer-text transition hover:border-cyan-300/50 hover:text-footer-heading"
          >
            Back to top <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
