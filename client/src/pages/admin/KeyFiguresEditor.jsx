import { Plus, Trash2 } from 'lucide-react';
import { inputCls as baseInput } from './ui.jsx';

const MAX = 4;
const clean = (s = '') => s.replace(/\s*\[(placeholder|sample)\]/gi, '');
const inputCls = baseInput;

/**
 * Edits settings.keyFigures. A figure appears on the public site (home page band, About page header)
 * only once it is marked verified; until then visitors see the capabilities strip instead.
 */
export default function KeyFiguresEditor({ figures = [], onChange }) {
  const update = (i, patch) => onChange(figures.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  const remove = (i) => onChange(figures.filter((_, idx) => idx !== i));
  const add = () => onChange([...figures, { label: '', value: '', isPlaceholder: true }]);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="max-w-2xl text-sm text-slate-500">
            Shown on the home page and About page only when ticked as verified. Until then the site shows a short
            list of what the company does, with no numbers.
          </p>
        </div>
        {figures.length < MAX && (
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal-600 hover:underline">
            <Plus className="h-3.5 w-3.5" /> Add figure
          </button>
        )}
      </div>

      {figures.length === 0 ? (
        <p className="mt-4 text-xs text-slate-400">No figures yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {figures.map((f, i) => (
            <div key={i} className="grid items-center gap-3 sm:grid-cols-[1fr_1.4fr_auto_auto]">
              <input
                value={f.value || ''}
                onChange={(e) => update(i, { value: e.target.value })}
                placeholder="Value, e.g. 3,500 MT"
                aria-label={`Figure ${i + 1} value`}
                className={inputCls}
              />
              <input
                value={clean(f.label || '')}
                onChange={(e) => update(i, { label: e.target.value })}
                placeholder="Label, e.g. Exported in 2025"
                aria-label={`Figure ${i + 1} label`}
                className={inputCls}
              />
              <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={!f.isPlaceholder}
                  onChange={(e) => update(i, { isPlaceholder: !e.target.checked, label: clean(f.label || '') })}
                  className="h-4 w-4 rounded border-slate-300 text-royal-600"
                />
                Verified, show on site
              </label>
              <button
                type="button"
                onClick={() => remove(i)}
                aria-label={`Remove figure ${i + 1}`}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
