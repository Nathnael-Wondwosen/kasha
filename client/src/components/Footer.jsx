import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Send, Sprout } from 'lucide-react';
import { useSite } from '../context/SiteContext.jsx';

export default function Footer() {
  const { settings, openRfq } = useSite();
  const contacts = settings?.contacts || {};

  return (
    <footer className="bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-700 text-cyan-400">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-white">
                {settings?.companyName || 'Kasha Agro-Export'}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              {settings?.tagline || 'Ethiopian Fresh Produce & Agricultural Exports.'}
            </p>
            <button type="button" onClick={() => openRfq()} className="btn-primary px-5 py-2.5 text-xs">
              Request a Quote
            </button>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-royal-400">Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="transition hover:text-white">About Us</Link></li>
              <li><Link to="/services" className="transition hover:text-white">Export & Sourcing Services</Link></li>
              <li><Link to="/quality" className="transition hover:text-white">Quality & Cold Chain</Link></li>
              <li><Link to="/projects" className="transition hover:text-white">Farms & Supply Programmes</Link></li>
              <li><Link to="/news" className="transition hover:text-white">News & Harvest Updates</Link></li>
              <li><Link to="/gallery" className="transition hover:text-white">Photo Gallery</Link></li>
            </ul>
          </div>

          {/* Export Desk */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-royal-400">Buyer Resources</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li><Link to="/products" className="transition hover:text-white">Export Catalogue</Link></li>
              <li><Link to="/products#calendar" className="transition hover:text-white">Seasonal Calendar</Link></li>
              <li><Link to="/careers" className="transition hover:text-white">Careers & Vacancies</Link></li>
              <li><Link to="/contact" className="transition hover:text-white">Contact Us</Link></li>
              <li><Link to="/legal" className="transition hover:text-white">Privacy Policy & Terms</Link></li>
              <li><Link to="/admin" className="font-semibold text-royal-400 hover:text-royal-300">Staff Admin Portal →</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-royal-400">Export Desk</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-royal-400" />
                <span>{contacts.address || 'Addis Ababa, Ethiopia [Placeholder]'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-royal-400" />
                <span>{contacts.phone || '+251 11 000 0000'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-royal-400" />
                <span>{contacts.email || 'exports@kasha-placeholder.com'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Send className="h-4 w-4 shrink-0 text-royal-400" />
                <span>WhatsApp / Telegram: {contacts.telegram || '@kasha_agro_placeholder'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings?.companyName || 'Kasha Agro-Export'}. All rights reserved.</p>
          <p>Placeholder figures & certificates shown pending company verification.</p>
        </div>
      </div>
    </footer>
  );
}
