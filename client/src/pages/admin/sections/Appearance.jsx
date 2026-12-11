import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, ExternalLink, Monitor, RotateCcw, Smartphone, Undo2 } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import { BODY_FONTS, COLOR_GROUPS, DEFAULT_THEME, FONTS, HEADING_FONTS, OPTIONS, PRESETS, fontStack } from '../../../theme/themeOptions.js';
import { applyTheme, buildThemeVars, contrastRatio, resolveColors, sanitizeTheme, themeWarnings } from '../../../theme/themeEngine.js';
import { ensureAllFonts } from '../../../theme/fontLoader.js';
import { Button, Card, CardHeader, PageHeader, Segmented, Select, cx, useFeedback } from '../ui.jsx';

const COLORS = [
  { key: 'primary', label: 'Brand colour', hint: 'Buttons, links and highlights' },
  { key: 'dark', label: 'Dark surfaces', hint: 'Hero, footer and dark sections' },
  { key: 'accent', label: 'Highlight', hint: 'Accent words on dark backgrounds' },
  { key: 'fresh', label: 'Fresh accent', hint: 'In-season and live indicators' },
];
const PREVIEW_PAGES = [
  { value: '/', label: 'Home' },
  { value: '/about', label: 'About' },
  { value: '/products', label: 'Products' },
  { value: '/news', label: 'News' },
  { value: '/contact', label: 'Contact' },
];
const DEVICES = { desktop: 1366, mobile: 390 };
const HEX = /^#[0-9a-f]{6}$/i;
const same = (a, b) => JSON.stringify(sanitizeTheme(a)) === JSON.stringify(sanitizeTheme(b));

function ColorRow({ color, value, onChange }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => (HEX.test(text) ? onChange(text.toUpperCase()) : setText(value));
  return (
    <div className="flex items-center gap-3">
      <label className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg shadow-sm ring-1 ring-inset ring-black/10" style={{ background: value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={color.label} />
      </label>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-navy-900">{color.label}</div>
        <div className="truncate text-xs text-slate-500">{color.hint}</div>
      </div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        maxLength={7}
        aria-label={`${color.label} hex value`}
        className="h-9 w-[5.5rem] rounded-lg border border-slate-200 px-2.5 font-mono text-xs uppercase text-navy-900 outline-none focus:border-royal-500 focus:ring-4 focus:ring-royal-500/10"
      />
    </div>
  );
}

function ShadeStrip({ theme }) {
  const vars = buildThemeVars(theme);
  const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  return (
    <div className="flex overflow-hidden rounded-lg ring-1 ring-inset ring-black/5" aria-label="Generated brand shades">
      {shades.map((s) => (
        <div key={s} className="h-6 flex-1" style={{ background: `rgb(${vars[`--royal-${s}`]})` }} title={`Shade ${s}`} />
      ))}
    </div>
  );
}

function FontGrid({ ids, value, onChange, weight, sample = 'Ag' }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3">
      {ids.map((id) => {
        const f = FONTS[id];
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            className={cx('relative rounded-lg border p-3 text-left transition', active ? 'border-royal-500 bg-royal-50/40 ring-1 ring-royal-500' : 'border-slate-200 hover:border-slate-300')}
          >
            {active && <Check className="absolute right-2 top-2 h-3.5 w-3.5 text-royal-600" />}
            <div className="text-2xl leading-none text-navy-900" style={{ fontFamily: fontStack(id), fontWeight: weight }}>
              {sample}
            </div>
            <div className="mt-2 truncate text-xs font-medium text-navy-900">{f.label}</div>
            <div className="truncate text-[11px] text-slate-400">{f.style}</div>
          </button>
        );
      })}
    </div>
  );
}

/* Which text/background pair each colour role is checked against (WCAG AA for normal text is 4.5:1). */
const CONTRAST = {
  heading: (c) => [c.heading, c.page, 'on page'],
  body: (c) => [c.body, c.page, 'on page'],
  muted: (c) => [c.muted, c.section, 'on soft bg'],
  link: (c) => [c.link, c.page, 'on page'],
  onDark: (c, t) => [c.onDark, t.dark, 'on dark'],
  buttonText: (c) => [c.buttonText, c.button, 'on button'],
  button2Text: (c) => [c.button2Text, c.button2, 'on button'],
  buttonDarkText: (c) => [c.buttonDarkText, c.buttonDark, 'on button'],
  header: (c) => [c.heading, c.header, 'menu text'],
};

function ContrastChip({ ratio, label }) {
  const pass = ratio >= 4.5;
  return (
    <span
      title={`Contrast ${ratio.toFixed(2)}:1 ${label}. ${pass ? 'Passes' : 'Below'} WCAG AA (4.5:1).`}
      className={cx('inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium', pass ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}
    >
      {pass ? <Check className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
      {ratio.toFixed(1)}
    </span>
  );
}

/** One colour role: shows the colour in use, whether it is automatic, and lets the admin override or reset it. */
function TokenRow({ token, value, overridden, contrast, onChange, onReset }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => (HEX.test(text) && text.toUpperCase() !== value ? onChange(text.toUpperCase()) : setText(value));
  return (
    <div className="flex items-center gap-3 py-2.5">
      <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-md shadow-sm ring-1 ring-inset ring-black/10" style={{ background: value }}>
        <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" aria-label={token.label} />
      </label>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-navy-900">{token.label}</span>
          {contrast && <ContrastChip ratio={contrastRatio(contrast[0], contrast[1])} label={contrast[2]} />}
        </div>
        {token.hint && <div className="truncate text-[11px] text-slate-500">{token.hint}</div>}
      </div>
      {overridden ? (
        <button type="button" onClick={onReset} title="Back to automatic" aria-label={`Reset ${token.label} to automatic`} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-navy-900">
          <Undo2 className="h-3.5 w-3.5" />
        </button>
      ) : (
        <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500" title="Derived from the brand colours">
          Auto
        </span>
      )}
      <input
        value={text}
        onChange={(e) => setText(e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        maxLength={7}
        aria-label={`${token.label} hex value`}
        className={cx(
          'h-8 w-[5.25rem] shrink-0 rounded-md border px-2 font-mono text-[11px] uppercase outline-none focus:border-royal-500 focus:ring-4 focus:ring-royal-500/10',
          overridden ? 'border-slate-300 text-navy-900' : 'border-slate-200 text-slate-400',
        )}
      />
    </div>
  );
}

/** A miniature of the site drawn with the resolved colours, so every role is visible at a glance. */
function PaletteSample({ c, theme }) {
  const radius = OPTIONS.buttonShape.find((o) => o.value === theme.buttonShape)?.css;
  const btn = { borderRadius: radius, fontSize: 11, fontWeight: 600, padding: '5px 11px', display: 'inline-flex', alignItems: 'center', gap: 4 };
  return (
    <div className="overflow-hidden rounded-lg ring-1 ring-inset ring-black/10" aria-hidden="true">
      <div className="flex items-center justify-between px-3 py-2" style={{ background: c.header, borderBottom: `1px solid ${c.border}` }}>
        <span className="text-[11px] font-bold" style={{ color: c.heading, fontFamily: fontStack(theme.headingFont) }}>Kasha</span>
        <span className="flex gap-2 text-[10px]" style={{ color: c.body }}><span>About</span><span>Products</span><span style={{ color: c.link }}>News</span></span>
      </div>
      <div className="grid grid-cols-[1.3fr_1fr] gap-2.5 p-3" style={{ background: c.page }}>
        <div className="rounded-md p-2.5" style={{ background: c.card, border: `1px solid ${c.border}` }}>
          <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: c.link }}>Export desk</div>
          <div className="mt-1 text-[13px] font-semibold leading-tight" style={{ color: c.heading, fontFamily: fontStack(theme.headingFont) }}>Fresh produce, graded to order</div>
          <div className="mt-1 text-[10px] leading-snug" style={{ color: c.body, fontFamily: fontStack(theme.bodyFont) }}>Sourced from Ethiopian growers.</div>
          <div className="mt-0.5 text-[9px]" style={{ color: c.muted }}>Updated 2 days ago</div>
          <div className="mt-2 flex gap-1.5">
            <span style={{ ...btn, background: c.button, color: c.buttonText }}>Get a quote <ArrowRight className="h-2.5 w-2.5" /></span>
            <span style={{ ...btn, background: c.button2, color: c.button2Text, border: `1px solid ${c.border}` }}>Products</span>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <div className="flex-1 rounded-md p-2.5" style={{ background: c.section }}>
            <div className="text-[10px] font-semibold" style={{ color: c.heading }}>Soft section</div>
            <div className="mt-0.5 text-[9px]" style={{ color: c.muted }}>Chips, hovers</div>
          </div>
          <div className="flex-1 rounded-md p-2.5" style={{ background: theme.dark }}>
            <div className="text-[10px] font-semibold" style={{ color: c.onDark }}>Dark <span style={{ color: theme.accent }}>section</span></div>
            <span className="mt-1.5" style={{ ...btn, fontSize: 9, padding: '3px 8px', background: c.buttonDark, color: c.buttonDarkText }}>Contact</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-3 py-2 text-[9px]" style={{ background: c.footer, color: c.footerText }}>
        <span style={{ color: c.footerAccent }} className="font-semibold uppercase tracking-wider">Footer</span>
        <span style={{ color: c.footerMuted }}>© Kasha Trading</span>
      </div>
    </div>
  );
}

function SiteColors({ draft, set }) {
  const [group, setGroup] = useState(COLOR_GROUPS[0].id);
  const c = useMemo(() => resolveColors(draft), [draft]);
  const overrides = draft.colors || {};
  const count = Object.keys(overrides).length;
  const setColor = (id, hex) => set({ colors: { ...overrides, [id]: hex } });
  const resetColor = (id) => {
    const next = { ...overrides };
    delete next[id];
    set({ colors: next });
  };
  const active = COLOR_GROUPS.find((g) => g.id === group);
  return (
    <Card>
      <CardHeader
        title="Site colours"
        description="Every surface, text and button colour. Each one follows the brand colours until you set it."
        action={
          count > 0 && (
            <button type="button" onClick={() => set({ colors: {} })} className="shrink-0 text-xs font-medium text-royal-600 hover:text-royal-700">
              Reset {count} to auto
            </button>
          )
        }
      />
      <div className="space-y-4 p-5">
        <PaletteSample c={c} theme={draft} />
        <OptionRow label="Neutral tone" hint="Greys used for text, borders and soft backgrounds">
          <Segmented
            size="sm"
            value={draft.neutral}
            onChange={(v) => set({ neutral: v })}
            options={OPTIONS.neutral.map((o) => ({ value: o.value, label: <><span className="h-2.5 w-2.5 rounded-full" style={{ background: o.swatch }} />{o.label}</> }))}
          />
        </OptionRow>
        <div className="border-t border-slate-100 pt-4">
          <Segmented
            size="sm"
            value={group}
            onChange={setGroup}
            options={COLOR_GROUPS.map((g) => ({ value: g.id, label: g.label.split(' ')[0], count: g.tokens.filter((t) => overrides[t.id]).length || undefined }))}
          />
          <div className="mt-2 divide-y divide-slate-100">
            {active.tokens.map((token) => (
              <TokenRow
                key={token.id}
                token={token}
                value={c[token.id]}
                overridden={Boolean(overrides[token.id])}
                contrast={CONTRAST[token.id]?.(c, draft)}
                onChange={(hex) => setColor(token.id, hex)}
                onReset={() => resetColor(token.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

/** Small drawings of each homepage hero layout, coloured with the draft theme. */
function HeroThumb({ style, c, theme }) {
  if (style === 'split') {
    return (
      <div className="grid h-full grid-cols-2 items-center gap-2 p-2.5" style={{ background: c.page }}>
        <div className="space-y-1.5">
          <div className="h-1.5 w-8 rounded-full" style={{ background: c.link, opacity: 0.35 }} />
          <div className="h-2 w-full rounded-sm" style={{ background: c.heading }} />
          <div className="h-2 w-3/4 rounded-sm" style={{ background: c.link }} />
          <div className="h-1 w-full rounded-full" style={{ background: c.muted, opacity: 0.4 }} />
          <div className="flex gap-1 pt-0.5"><div className="h-2.5 w-7 rounded-full" style={{ background: c.button }} /><div className="h-2.5 w-6 rounded-full" style={{ border: `1px solid ${c.border}`, background: c.button2 }} /></div>
        </div>
        <div className="relative h-[85%] overflow-hidden rounded-md bg-cover bg-center" style={{ backgroundImage: 'url(/images/hero-farm.jpg)' }}>
          <div className="absolute left-1 top-1 h-3 w-8 rounded-sm" style={{ background: theme.dark, opacity: 0.85 }} />
        </div>
      </div>
    );
  }
  return (
    <div className="relative h-full bg-cover bg-center" style={{ backgroundImage: 'url(/images/hero-farm.jpg)' }}>
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${theme.dark}EE, ${theme.dark}66)` }} />
      <div className="relative space-y-1.5 p-2.5 pt-4">
        <div className="h-2 w-2/3 rounded-sm" style={{ background: c.onDark }} />
        <div className="h-2 w-1/2 rounded-sm" style={{ background: theme.accent }} />
        <div className="h-1 w-3/4 rounded-full" style={{ background: c.onDark, opacity: 0.4 }} />
        <div className="flex gap-1 pt-0.5"><div className="h-2.5 w-7 rounded-full" style={{ background: c.buttonDark }} /><div className="h-2.5 w-6 rounded-full border border-white/50" /></div>
      </div>
      <div className="absolute inset-x-0 bottom-0 flex gap-1 border-t border-white/20 px-2.5 py-1.5">
        {[0, 1, 2].map((i) => <div key={i} className="h-0.5 flex-1 rounded-full" style={{ background: i === 0 ? theme.accent : 'rgba(255,255,255,0.3)' }} />)}
      </div>
    </div>
  );
}

function HeroLayout({ draft, set }) {
  const c = useMemo(() => resolveColors(draft), [draft]);
  return (
    <Card>
      <CardHeader title="Homepage hero" description="The first thing visitors see. The text comes from Settings → Hero." />
      <div className="grid grid-cols-2 gap-3 p-4">
        {OPTIONS.heroStyle.map((o) => {
          const active = draft.heroStyle === o.value;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => set({ heroStyle: o.value, preset: draft.preset })}
              aria-pressed={active}
              className={cx('overflow-hidden rounded-lg border text-left transition', active ? 'border-royal-500 ring-1 ring-royal-500' : 'border-slate-200 hover:border-slate-300')}
            >
              <div className="h-24 overflow-hidden border-b border-slate-100" aria-hidden="true">
                <HeroThumb style={o.value} c={c} theme={draft} />
              </div>
              <div className="px-3 py-2.5">
                <div className="flex items-center gap-1 text-[13px] font-semibold text-navy-900">
                  {o.label} {active && <Check className="h-3.5 w-3.5 text-royal-600" />}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{o.note}</div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}

function OptionRow({ label, hint, children }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="text-sm font-medium text-navy-900">{label}</div>
        {hint && <div className="text-xs text-slate-500">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** The real website in an iframe, scaled to fit, receiving the draft theme by postMessage. */
function LivePreview({ theme }) {
  const [page, setPage] = useState('/');
  const [device, setDevice] = useState('desktop');
  const [box, setBox] = useState({ w: 800, h: 600 });
  const wrapRef = useRef(null);
  const frameRef = useRef(null);

  const send = () => frameRef.current?.contentWindow?.postMessage({ type: 'kasha:theme-preview', theme }, window.location.origin);

  useEffect(send, [theme]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onMsg = (e) => e.origin === window.location.origin && e.data?.type === 'kasha:preview-ready' && e.source === frameRef.current?.contentWindow && send();
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const width = DEVICES[device];
  const scale = Math.min(1, box.w / width);
  const frameW = device === 'mobile' ? width : width;

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-2.5">
        <span className="mr-auto flex items-center gap-2 text-sm font-semibold text-navy-900">
          <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
          Live preview
        </span>
        <Select value={page} onChange={(e) => setPage(e.target.value)} className="!h-8 !w-32 !py-0 text-[13px]" aria-label="Preview page">
          {PREVIEW_PAGES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </Select>
        <Segmented size="sm" value={device} onChange={setDevice} options={[{ value: 'desktop', label: <Monitor className="h-3.5 w-3.5" aria-label="Desktop" /> }, { value: 'mobile', label: <Smartphone className="h-3.5 w-3.5" aria-label="Mobile" /> }]} />
        <a href={page} target="_blank" rel="noreferrer" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900" title="Open page" aria-label="Open page in new tab">
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <div ref={wrapRef} className="relative flex-1 overflow-hidden bg-slate-100">
        <div
          className={cx('absolute left-1/2 top-0 origin-top bg-white', device === 'mobile' && 'top-4 overflow-hidden rounded-[22px] shadow-xl ring-8 ring-navy-950')}
          style={{ width: frameW, height: (device === 'mobile' ? Math.min(844, (box.h - 32) / scale) : box.h / scale), transform: `translateX(-50%) scale(${scale})` }}
        >
          <iframe key={page} ref={frameRef} src={page} title="Website preview" className="h-full w-full border-0" onLoad={send} />
        </div>
      </div>
    </Card>
  );
}

export default function Appearance({ notify, refreshBootstrap }) {
  const { confirm } = useFeedback();
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(ensureAllFonts, []); // font samples below render in their own face

  useEffect(() => {
    apiRequest('/api/admin/settings', { auth: true })
      .then((r) => {
        const t = sanitizeTheme(r.settings?.theme);
        setSaved(t);
        setDraft(t);
      })
      .catch((e) => notify(e.message, 'error'));
  }, [notify]);

  const warnings = useMemo(() => (draft ? themeWarnings(draft) : []), [draft]);
  if (!draft) {
    return (
      <div>
        <PageHeader title="Appearance" description="Brand colours, fonts and shape for the whole website." />
        <Card className="h-[70vh] animate-pulse" />
      </div>
    );
  }

  const dirty = !same(draft, saved);
  const set = (patch) => setDraft((d) => ({ ...d, ...patch, preset: patch.preset || 'custom' }));
  // Presets change colours, fonts and shape, but keep the chosen homepage layout.
  const applyPreset = (p) => setDraft((d) => ({ ...sanitizeTheme(p.theme), heroStyle: d.heroStyle, preset: p.id }));

  const publish = async () => {
    if (warnings.length) {
      const ok = await confirm({ title: 'Publish with contrast warnings?', text: 'Some text may be hard to read for visitors. You can still publish and adjust later.', confirmLabel: 'Publish anyway' });
      if (!ok) return;
    }
    setSaving(true);
    try {
      const res = await apiRequest('/api/admin/settings/theme', { method: 'PUT', body: draft, auth: true });
      const t = sanitizeTheme(res.theme);
      setSaved(t);
      setDraft(t);
      applyTheme(t, { persist: true });
      refreshBootstrap();
      notify('Appearance published to the website');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const ratio = contrastRatio(draft.primary, '#FFFFFF');

  return (
    <div className="pb-20">
      <PageHeader title="Appearance" description="Colours, fonts, shape and homepage layout for the whole website. Preview changes live, then publish." />

      <div className="grid gap-6 xl:grid-cols-[minmax(380px,460px)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Theme presets" description="Curated starting points. Fine-tune anything below." />
            <div className="grid grid-cols-2 gap-2.5 p-4">
              {PRESETS.map((p) => {
                const active = draft.preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    aria-pressed={active}
                    className={cx('group relative overflow-hidden rounded-lg border text-left transition', active ? 'border-royal-500 ring-1 ring-royal-500' : 'border-slate-200 hover:border-slate-300')}
                  >
                    <div className="flex h-14 items-end gap-1.5 p-2.5" style={{ background: p.theme.dark }}>
                      <span className="text-lg leading-none text-white" style={{ fontFamily: fontStack(p.theme.headingFont), fontWeight: p.theme.headingWeight }}>
                        Aa
                      </span>
                      <span className="ml-auto h-4 w-4 rounded-full ring-2 ring-white/20" style={{ background: p.theme.primary }} />
                      <span className="h-4 w-4 rounded-full ring-2 ring-white/20" style={{ background: p.theme.accent }} />
                    </div>
                    <div className="px-2.5 py-2">
                      <div className="flex items-center gap-1 text-[13px] font-semibold text-navy-900">
                        {p.name} {active && <Check className="h-3.5 w-3.5 text-royal-600" />}
                      </div>
                      <div className="truncate text-[11px] text-slate-500">{p.note}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title="Brand colours" description="Shades are generated automatically from each colour." />
            <div className="space-y-4 p-5">
              {COLORS.map((c) => (
                <ColorRow key={c.key} color={c} value={draft[c.key]} onChange={(v) => set({ [c.key]: v })} />
              ))}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500">
                  <span>Brand shades</span>
                  <span className={ratio >= 4.5 ? 'text-emerald-600' : 'text-amber-600'}>Button text contrast {ratio.toFixed(1)}:1</span>
                </div>
                <ShadeStrip theme={draft} />
              </div>
              {warnings.length > 0 && (
                <ul className="space-y-1.5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  {warnings.map((w) => (
                    <li key={w} className="flex gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          <SiteColors draft={draft} set={set} />

          <HeroLayout draft={draft} set={set} />

          <Card>
            <CardHeader title="Typography" description="Self-hosted fonts. Visitors download only the two the theme uses." />
            <div className="space-y-6 p-5">
              <div>
                <div className="mb-2 text-sm font-medium text-navy-900">Heading font</div>
                <FontGrid ids={HEADING_FONTS} value={draft.headingFont} onChange={(v) => set({ headingFont: v })} weight={draft.headingWeight} />
              </div>
              <div>
                <div className="mb-2 text-sm font-medium text-navy-900">Body font</div>
                <FontGrid ids={BODY_FONTS} value={draft.bodyFont} onChange={(v) => set({ bodyFont: v })} weight={400} sample="Aa" />
              </div>
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <OptionRow label="Heading weight" hint="How bold titles look">
                  <Segmented size="sm" value={draft.headingWeight} onChange={(v) => set({ headingWeight: v })} options={OPTIONS.headingWeight} />
                </OptionRow>
                <OptionRow label="Heading spacing" hint="Letter spacing in titles">
                  <Segmented size="sm" value={draft.headingTracking} onChange={(v) => set({ headingTracking: v })} options={OPTIONS.headingTracking} />
                </OptionRow>
                <OptionRow label="Text size" hint="Scales all text on the site">
                  <Segmented size="sm" value={draft.textSize} onChange={(v) => set({ textSize: v })} options={OPTIONS.textSize} />
                </OptionRow>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Shape" />
            <div className="space-y-4 p-5">
              <OptionRow label="Buttons">
                <Segmented size="sm" value={draft.buttonShape} onChange={(v) => set({ buttonShape: v })} options={OPTIONS.buttonShape} />
              </OptionRow>
              <OptionRow label="Cards & images" hint="Corner rounding">
                <Segmented size="sm" value={draft.cornerStyle} onChange={(v) => set({ cornerStyle: v })} options={OPTIONS.cornerStyle} />
              </OptionRow>
            </div>
          </Card>
        </div>

        <div className="h-[640px] xl:sticky xl:top-24 xl:h-[calc(100vh-8rem)]">
          <LivePreview theme={draft} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:left-[248px]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <span className="flex items-center gap-2 text-sm text-slate-600">
            <span className={cx('h-2 w-2 rounded-full', dirty ? 'bg-amber-500' : 'bg-emerald-500')} />
            {dirty ? 'Unpublished changes. Visitors still see the published theme.' : 'The website shows this theme.'}
          </span>
          <div className="flex gap-2">
            <Button variant="ghost" icon={RotateCcw} disabled={same(draft, DEFAULT_THEME)} onClick={() => setDraft({ ...DEFAULT_THEME })}>
              Original theme
            </Button>
            <Button variant="secondary" disabled={!dirty} onClick={() => setDraft(saved)}>
              Discard
            </Button>
            <Button loading={saving} disabled={!dirty} onClick={publish}>
              Publish theme
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
