import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DEFAULT_TOP_BAR, TOP_BAR_MAX_ITEMS, TOP_BAR_MAX_TEXT, TOP_BAR_TYPES, resolveTopBar } from '../../utils/topBar.js';
import { Button, IconButton, Input, Segmented, Select, Toggle } from './ui.jsx';

const SIDES = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

/** Strip preview drawn exactly as visitors see it (desktop). */
function Preview({ bar }) {
  if (!bar.enabled) {
    return <div className="rounded-lg border border-dashed border-slate-200 px-4 py-3 text-center text-xs text-slate-400">The top bar is hidden on the website.</div>;
  }
  return (
    <div className="overflow-hidden rounded-lg bg-navy-950 text-[12px] text-slate-300 ring-1 ring-black/5">
      <div className="flex h-9 items-center justify-between gap-4 px-4">
        {[bar.left, bar.right].map((items, col) => (
          <div key={col} className="flex min-w-0 items-center gap-4">
            {items.map(({ type, text, icon: Icon }, i) => (
              <span key={`${type}-${i}`} className="flex min-w-0 items-center gap-1.5">
                <Icon className="h-3 w-3 shrink-0 text-cyan-300" />
                <span className="truncate">{text}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TopBarEditor({ value, contacts = {}, onChange }) {
  const bar = value && Array.isArray(value.items) ? value : DEFAULT_TOP_BAR;
  const items = bar.items;
  const update = (patch) => onChange({ ...bar, ...patch });
  const setItem = (i, patch) => update({ items: items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });
  const move = (i, dir) => {
    const next = [...items];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    update({ items: next });
  };
  const resolved = resolveTopBar(bar, contacts);

  return (
    <div className="space-y-6">
      <Toggle
        checked={bar.enabled !== false}
        onChange={(v) => update({ enabled: v })}
        label="Show the top bar"
        description="A slim contact strip above the menu on tablets and desktops. It folds away when visitors scroll."
      />

      <div>
        <div className="mb-2 text-xs font-medium text-slate-500">Preview</div>
        <Preview bar={resolved} />
      </div>

      <div className="space-y-2.5">
        {items.map((it, i) => {
          const def = TOP_BAR_TYPES[it.type] || TOP_BAR_TYPES.note;
          const fallback = def.contact ? (contacts[def.contact] || '').replace(/\s*\[(placeholder|sample)\]/gi, '') : '';
          return (
            <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2.5 sm:flex-nowrap">
              <Select value={it.type} onChange={(e) => setItem(i, { type: e.target.value })} className="!h-9 !w-40 !py-0 text-[13px]" aria-label={`Item ${i + 1} type`}>
                {Object.entries(TOP_BAR_TYPES).map(([id, t]) => <option key={id} value={id}>{t.label}</option>)}
              </Select>
              <Input
                value={it.text}
                maxLength={TOP_BAR_MAX_TEXT}
                onChange={(e) => setItem(i, { text: e.target.value })}
                placeholder={def.contact ? (fallback ? `Uses contact ${def.label.toLowerCase()}: ${fallback}` : `Add a ${def.label.toLowerCase()} in Contact details`) : def.label === 'Working hours' ? 'e.g. Mon–Sat, 8:30–17:30 EAT' : 'Short message'}
                className="!h-9 min-w-[12rem] flex-1 text-[13px]"
                aria-label={`Item ${i + 1} text`}
              />
              <Segmented size="sm" value={it.side} onChange={(v) => setItem(i, { side: v })} options={SIDES} />
              <div className="flex">
                <IconButton label="Move up" icon={ArrowUp} disabled={i === 0} onClick={() => move(i, -1)} />
                <IconButton label="Move down" icon={ArrowDown} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                <IconButton label="Remove item" icon={Trash2} tone="danger" onClick={() => update({ items: items.filter((_, j) => j !== i) })} />
              </div>
            </div>
          );
        })}
        {items.length === 0 && <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">No items. Add one below, or the bar stays hidden.</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" icon={Plus} disabled={items.length >= TOP_BAR_MAX_ITEMS} onClick={() => update({ items: [...items, { type: 'hours', text: '', side: 'right' }] })}>
          Add item
        </Button>
        <Button variant="ghost" icon={RotateCcw} onClick={() => update({ items: DEFAULT_TOP_BAR.items })}>
          Use contact details
        </Button>
        <span className="text-xs text-slate-400">Up to {TOP_BAR_MAX_ITEMS} items. Leave address, phone, email or WhatsApp blank to follow Contact details.</span>
      </div>
    </div>
  );
}
