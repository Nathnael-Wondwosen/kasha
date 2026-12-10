import { useState } from 'react';
import { Calendar } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SeasonalCalendar({ products = [], onSelectProduct }) {
  const [activeMonth, setActiveMonth] = useState(null);
  const currentMonth = new Date().getMonth() + 1;

  const visibleProducts = activeMonth
    ? products.filter((p) => (p.seasonMonths || []).includes(activeMonth))
    : products;

  return (
    <div id="calendar" className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-soft sm:p-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="eyebrow">
            <Calendar className="h-4 w-4" />
            12-month harvest &amp; export window [Sample]
          </div>
          <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">Seasonal Availability Calendar</h3>
          <p className="mt-2 text-sm text-slate-600">
            Click any month to filter produce ready for export dispatch.
          </p>
        </div>
        {activeMonth && (
          <button
            type="button"
            onClick={() => setActiveMonth(null)}
            className="btn-outline px-4 py-2 text-xs"
          >
            Show All Months
          </button>
        )}
      </div>

      {/* Month Filter Pills */}
      <div className="mt-6 grid grid-cols-6 gap-2 sm:grid-cols-12">
        {MONTHS.map((label, idx) => {
          const monthNum = idx + 1;
          const isSelected = activeMonth === monthNum;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActiveMonth(isSelected ? null : monthNum)}
              aria-pressed={isSelected}
              className={`relative rounded-xl py-2.5 text-xs font-bold transition-all duration-200 ${
                isSelected
                  ? 'bg-gradient-to-br from-royal-600 to-cyan-500 text-white shadow-pill'
                  : 'bg-slate-50 text-slate-700 hover:-translate-y-0.5 hover:bg-royal-50 hover:text-royal-700'
              }`}
            >
              {label}
              {monthNum === currentMonth && (
                <span
                  className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-leaf-500'}`}
                  title="Current month"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Availability Matrix */}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Commodity</th>
              {MONTHS.map((m, idx) => (
                <th
                  key={m}
                  className={`px-1.5 py-3 text-center ${
                    activeMonth === idx + 1 ? 'font-bold text-royal-600' : ''
                  }`}
                >
                  {m}
                </th>
              ))}
              <th className="py-3 pl-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleProducts.map((product) => (
              <tr key={product._id || product.slug} className="hover:bg-slate-50/80">
                <td className="py-3.5 pr-4">
                  <div className="font-semibold text-navy-900">{product.name}</div>
                  <div className="text-xs text-slate-500">{product.origin}</div>
                </td>
                {MONTHS.map((m, idx) => {
                  const available = (product.seasonMonths || []).includes(idx + 1);
                  return (
                    <td key={m} className="px-1.5 py-3.5 text-center">
                      <span
                        className={`inline-block h-3.5 w-full rounded-full transition-colors ${
                          available ? 'bg-gradient-to-r from-royal-600 to-cyan-500' : 'bg-slate-100'
                        } ${available && idx + 1 === currentMonth ? 'ring-2 ring-leaf-400 ring-offset-1' : ''}`}
                        title={`${product.name} — ${m}: ${available ? 'In Season' : 'Off-Season'}`}
                      />
                    </td>
                  );
                })}
                <td className="py-3.5 pl-4 text-right">
                  {onSelectProduct && (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-xs font-bold text-royal-600 hover:text-royal-700"
                    >
                      Quote →
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
