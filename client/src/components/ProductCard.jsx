import { ArrowRight, Clock3, MapPin, Package, Send } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';

const CATEGORY_LABELS = {
  fruits: 'Fresh Fruits',
  vegetables: 'Vegetables',
  coffee_pulses: 'Coffee & Pulses',
  herbs_spices: 'Herbs & Spices',
  industrial: 'Industrial Plant',
};

const clean = (s = '') => String(s).replace(/\s*\[(placeholder|sample)\]/gi, '');

export default function ProductCard({ product, onQuote, onInspect }) {
  const { lang } = useI18n();
  const title = lang === 'am' && product.am?.name ? product.am.name : product.name;
  const desc = lang === 'am' && product.am?.shortDescription ? product.am.shortDescription : product.shortDescription;
  const inSeason = (product.seasonMonths || []).includes(new Date().getMonth() + 1);

  const specs = [
    { icon: MapPin, label: 'Origin', value: clean(product.origin) },
    { icon: Package, label: 'Spec', value: product.specification },
    { icon: Package, label: 'MOQ', value: product.minOrder },
    { icon: Clock3, label: 'Shelf life', value: product.shelfLife },
  ].filter((s) => s.value);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-royal-200 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl || '/images/hero-farm.jpg'}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/0 to-navy-950/20" />

        <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy-900 backdrop-blur-md">
          {CATEGORY_LABELS[product.category] || product.category}
        </span>
        {inSeason && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-navy-950/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-leaf-300 ring-1 ring-leaf-400/30 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" /> In season
          </span>
        )}

        {product.grade && (
          <span className="absolute bottom-4 left-4 text-xs font-semibold text-white/90 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-0">
            {product.grade}
          </span>
        )}

        {/* Hover quick-quote */}
        <button
          type="button"
          onClick={() => onQuote?.(product)}
          className="absolute inset-x-4 bottom-4 hidden translate-y-3 [@media(hover:hover)]:flex items-center justify-center gap-2 rounded-full bg-white/95 py-2.5 text-sm font-bold text-navy-900 opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-white focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Send className="h-4 w-4 text-royal-600" /> Order This Item
        </button>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-extrabold tracking-tight text-navy-900 transition-colors group-hover:text-royal-700">
          {title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{desc}</p>

        {specs.length > 0 && (
          <dl className="mt-5 grid gap-2.5 rounded-2xl bg-slate-50 p-4 text-xs">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-royal-600" />
                <dt className="w-[4.5rem] shrink-0 font-semibold text-slate-400">{label}</dt>
                <dd className="font-semibold text-slate-700">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto flex items-center justify-between pt-5">
          <button type="button" onClick={() => onInspect?.(product)} className="link-arrow">
            View Details <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onQuote?.(product)}
            className="rounded-full bg-royal-50 px-4 py-2 text-xs font-bold text-royal-700 transition hover:bg-royal-600 hover:text-white"
          >
            Order This Item
          </button>
        </div>
      </div>
    </article>
  );
}
