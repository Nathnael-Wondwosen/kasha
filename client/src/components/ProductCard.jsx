import { ArrowRight, MapPin, Package } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';

const CATEGORY_LABELS = {
  fruits: 'FRESH FRUITS',
  vegetables: 'VEGETABLES',
  coffee_pulses: 'COFFEE & PULSES',
  herbs_spices: 'HERBS & SPICES',
};

export default function ProductCard({ product, onQuote, onInspect }) {
  const { lang } = useI18n();
  const title = lang === 'am' && product.am?.name ? product.am.name : product.name;
  const desc = lang === 'am' && product.am?.shortDescription ? product.am.shortDescription : product.shortDescription;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl || '/images/hero-farm.jpg'}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div>
          <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
            {CATEGORY_LABELS[product.category] || product.category}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-bold text-navy-900">{title}</h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{desc}</p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-royal-600" />
            <span>{product.origin}</span>
          </div>
          <div className="flex items-center gap-2">
            <Package className="h-3.5 w-3.5 text-navy-700" />
            <span>MOQ: {product.minOrder}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => onInspect?.(product)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-royal-600 transition-colors hover:text-royal-700"
          >
            View Details <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onQuote?.(product)}
            className="rounded-full bg-royal-50 px-3.5 py-1.5 text-xs font-bold text-royal-700 transition hover:bg-royal-600 hover:text-white"
          >
            Quote
          </button>
        </div>
      </div>
    </article>
  );
}
