import { useState } from 'react';
import { ArrowRight, CalendarDays, Info } from 'lucide-react';
import { useI18n } from '../context/I18nContext.jsx';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const clean = (s = '') => String(s).replace(/\s*\[(placeholder|sample)\]/gi, '');

export default function SeasonalCalendar({ products = [], onSelectProduct }) {
  const { lang } = useI18n();
  const currentMonth = new Date().getMonth() + 1;
  const [selected, setSelected] = useState(null);
  const focusMonth = selected ?? currentMonth;

  const inSeason = (p, m) => (p.seasonMonths || []).includes(m);
  const availableCount = products.filter((p) => inSeason(p, focusMonth)).length;
  const name = (p) => (lang === 'am' && p.am?.name ? p.am.name : p.name);

  return (
    <div id="calendar">
      {/* Header */}
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <span className="eyebrow">Harvest &amp; supply</span>
          <h2 className="mt-3 text-[1.75rem] font-extrabold leading-[1.18] tracking-tight sm:text-[2rem] lg:text-[2.375rem] text-navy-900">
            Seasonal availability calendar
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-[17px]">
            Typical export windows for each product. Select a month to see what is ready to ship.
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-card">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-50 text-royal-600">
            <CalendarDays className="h-6 w-6" />
          </span>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {selected ? 'Available in' : 'In season now'} · {MONTH_NAMES[focusMonth - 1]}
            </div>
            <div className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-navy-900">
              {availableCount} <span className="text-base font-semibold text-slate-500">of {products.length} products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar card */}
      <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid grid-cols-6 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-12 xl:w-[40rem]" role="group" aria-label="Filter by month">
            {MONTHS.map((m, i) => {
              const month = i + 1;
              const on = selected === month;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSelected(on ? null : month)}
                  className={`relative rounded-lg py-2 text-xs font-semibold transition-all ${
                    on ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'
                  }`}
                >
                  {m}
                  {month === currentMonth && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-leaf-500" aria-label="current month" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-6 rounded-full bg-royal-600" /> In season
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-6 rounded-full bg-slate-100" /> Off season
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-leaf-500" /> Current month
            </span>
            {selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="font-semibold text-royal-600 hover:text-royal-700"
              >
                Clear filter
              </button>
            )}
          </div>
        </div>

        {/* Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed border-collapse text-left text-sm lg:min-w-[900px]">
            <colgroup>
              <col className="w-44 sm:w-64 lg:w-[19rem]" />
              {MONTHS.map((m) => (
                <col key={m} />
              ))}
              <col className="w-24 sm:w-28" />
            </colgroup>
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="sticky left-0 z-10 bg-white py-4 pl-4 pr-3 sm:pl-6 sm:pr-4">Product</th>
                {MONTHS.map((m, i) => {
                  const month = i + 1;
                  const highlight = month === focusMonth;
                  return (
                    <th
                      key={m}
                      className={`py-4 text-center font-semibold ${highlight ? 'bg-royal-50/70 text-royal-700' : ''}`}
                    >
                      <span className="block">{m}</span>
                      {month === currentMonth && (
                        <span className="mt-1 inline-block rounded-full bg-leaf-400/25 px-1.5 text-[9px] font-bold text-leaf-500">
                          NOW
                        </span>
                      )}
                    </th>
                  );
                })}
                <th className="py-4 pl-4 pr-4 text-right sm:pr-6">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const dim = selected && !inSeason(p, selected);
                return (
                  <tr
                    key={p._id || p.slug}
                    className={`group border-t border-slate-100 transition-opacity duration-300 ${dim ? 'opacity-35' : ''}`}
                  >
                    <td className="sticky left-0 z-10 bg-white py-3.5 pl-4 pr-3 shadow-[1px_0_0_rgb(241,245,249)] transition-colors group-hover:bg-slate-50 sm:pl-6 sm:pr-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl || '/images/hero-farm.jpg'}
                          alt=""
                          className="hidden h-11 w-11 shrink-0 rounded-xl object-cover sm:block"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <div className="line-clamp-2 font-semibold leading-snug text-navy-900">{name(p)}</div>
                          <div className="truncate text-xs text-slate-500">{clean(p.origin)}</div>
                        </div>
                      </div>
                    </td>
                    {MONTHS.map((m, i) => {
                      const month = i + 1;
                      const on = inSeason(p, month);
                      const prev = month > 1 && inSeason(p, month - 1);
                      const next = month < 12 && inSeason(p, month + 1);
                      const highlight = month === focusMonth;
                      return (
                        <td
                          key={m}
                          className={`px-0 py-3.5 transition-colors ${highlight ? 'bg-royal-50/70' : 'group-hover:bg-slate-50'}`}
                          title={`${p.name} · ${MONTH_NAMES[i]}: ${on ? 'in season' : 'off season'}`}
                        >
                          <span
                            className={`block h-2.5 ${
                              on
                                ? `bg-royal-600 ${prev ? '' : 'ml-1 rounded-l-full'} ${next ? '' : 'mr-1 rounded-r-full'}`
                                : 'mx-1 rounded-full bg-slate-100'
                            }`}
                          />
                        </td>
                      );
                    })}
                    <td className="py-3.5 pl-4 pr-4 text-right transition-colors group-hover:bg-slate-50 sm:pr-6">
                      {onSelectProduct && (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-royal-600 hover:bg-royal-600 hover:text-white"
                        >
                          Quote <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2 border-t border-slate-100 px-4 py-4 text-xs text-slate-500 sm:px-6">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Indicative windows. Exact dates vary with rainfall and altitude each season, so confirm availability with our
          export desk.
        </div>
      </div>
    </div>
  );
}
