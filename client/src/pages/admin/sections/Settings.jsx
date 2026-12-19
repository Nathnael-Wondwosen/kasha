import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Building2, Globe, Home, LayoutPanelTop, Phone, Search, Share2 } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import KeyFiguresEditor from '../KeyFiguresEditor.jsx';
import TopBarEditor from '../TopBarEditor.jsx';
import { Button, Card, CardHeader, Field, Input, PageHeader, Textarea, cx } from '../ui.jsx';
import LogoField from '../LogoField.jsx';

const SECTIONS = [
  { id: 'company', label: 'Company', icon: Building2, description: 'Name, tagline and downloadable profile.' },
  { id: 'contact', label: 'Contact details', icon: Phone, description: 'Shown in the footer, contact page and quote emails.' },
  { id: 'topbar', label: 'Top bar', icon: LayoutPanelTop, description: 'Contact strip above the menu. Turn it on or off and choose what it shows.' },
  { id: 'social', label: 'Social links', icon: Share2, description: 'Leave blank to hide a network.' },
  { id: 'seo', label: 'Search & sharing', icon: Search, description: 'How the site appears in Google and link previews.' },
  { id: 'hero', label: 'Home hero', icon: Home, description: 'The first slide of the home page.' },
  { id: 'figures', label: 'Key figures', icon: BarChart3, description: 'Verified numbers for the home and About pages.' },
];
const EDITABLE = ['companyName', 'tagline', 'logoUrl', 'companyProfileUrl', 'contacts', 'socialLinks', 'seo', 'hero', 'keyFigures', 'topBar'];

export default function Settings({ notify, refreshBootstrap }) {
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [section, setSection] = useState('company');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest('/api/admin/settings', { auth: true })
      .then((r) => {
        const s = r.settings || {};
        setSaved(s);
        setDraft(s);
      })
      .catch((e) => notify(e.message, 'error'));
  }, [notify]);

  const dirty = useMemo(() => saved && draft && EDITABLE.some((k) => JSON.stringify(saved[k] ?? null) !== JSON.stringify(draft[k] ?? null)), [saved, draft]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!draft) {
    return (
      <div>
        <PageHeader title="Settings" description="Company details and website content." />
        <Card className="h-96 animate-pulse" />
      </div>
    );
  }

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const setIn = (group, key, value) => setDraft((d) => ({ ...d, [group]: { ...(d[group] || {}), [key]: value } }));
  const text = (group, key, label, opts = {}) => {
    const value = group ? draft[group]?.[key] ?? '' : draft[key] ?? '';
    const onChange = (e) => (group ? setIn(group, key, e.target.value) : set(key, e.target.value));
    const id = `s-${group || 'root'}-${key}`;
    return (
      <Field label={label} hint={opts.hint} htmlFor={id} className={opts.wide ? 'sm:col-span-2' : ''} aside={opts.max ? `${value.length}/${opts.max}` : undefined}>
        {opts.rows ? <Textarea id={id} rows={opts.rows} value={value} onChange={onChange} maxLength={opts.max} placeholder={opts.placeholder} /> : <Input id={id} value={value} onChange={onChange} maxLength={opts.max} placeholder={opts.placeholder} type={opts.type} />}
      </Field>
    );
  };

  const save = async () => {
    setSaving(true);
    try {
      const body = Object.fromEntries(EDITABLE.map((k) => [k, draft[k]]));
      const res = await apiRequest('/api/admin/settings', { method: 'PUT', body, auth: true });
      setSaved(res.settings);
      setDraft(res.settings);
      refreshBootstrap();
      notify('Settings saved and published');
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const current = SECTIONS.find((s) => s.id === section);

  return (
    <div className="pb-20">
      <PageHeader title="Settings" description="Company details and website content. Changes go live when you save." />
      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Settings sections">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={cx('flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition', section === id ? 'bg-white text-navy-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:bg-white/70 hover:text-navy-900')}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              {label}
            </button>
          ))}
        </nav>

        <Card>
          <CardHeader title={current.label} description={current.description} />
          <div className="p-5">
            {section === 'company' && (
              <div className="grid gap-5 sm:grid-cols-2">
                {text(null, 'companyName', 'Company name')}
                {text(null, 'tagline', 'Tagline')}
                <LogoField value={draft.logoUrl} onChange={(v) => set('logoUrl', v)} notify={notify} />
                {text(null, 'companyProfileUrl', 'Company profile (PDF) link', { hint: 'Used by the "Download company profile" button.', placeholder: 'https://…' })}
              </div>
            )}
            {section === 'contact' && (
              <div className="grid gap-5 sm:grid-cols-2">
                {text('contacts', 'email', 'Email', { type: 'email' })}
                {text('contacts', 'phone', 'Phone')}
                {text('contacts', 'whatsapp', 'WhatsApp number', { hint: 'International format, digits only, e.g. 251900000000.' })}
                {text('contacts', 'telegram', 'Telegram handle', { placeholder: '@username' })}
                {text('contacts', 'address', 'Address', { wide: true, rows: 2 })}
                {text('contacts', 'hours', 'Business hours', { wide: true, rows: 2, hint: 'Shown on the Contact page. Leave blank to hide.' })}
                {text('contacts', 'mapEmbedUrl', 'Google Maps embed link', { wide: true, hint: 'From Google Maps → Share → Embed a map → copy the src link.' })}
              </div>
            )}
            {section === 'social' && (
              <div className="grid gap-5 sm:grid-cols-2">
                {text('socialLinks', 'linkedin', 'LinkedIn', { placeholder: 'https://linkedin.com/company/…' })}
                {text('socialLinks', 'facebook', 'Facebook', { placeholder: 'https://facebook.com/…' })}
                {text('socialLinks', 'instagram', 'Instagram', { placeholder: 'https://instagram.com/…' })}
                {text('socialLinks', 'x', 'X (Twitter)', { placeholder: 'https://x.com/…' })}
              </div>
            )}
            {section === 'seo' && (
              <div className="space-y-5">
                {text('seo', 'metaTitle', 'Page title', { max: 70, hint: 'Shown as the headline in search results. Aim for 50–60 characters.' })}
                {text('seo', 'metaDescription', 'Description', { rows: 3, max: 180, hint: 'Shown under the title in search results. Aim for 140–160 characters.' })}
                {text('seo', 'keywords', 'Keywords', { hint: 'Comma separated.' })}
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-500"><Globe className="h-3.5 w-3.5" /> Search result preview</div>
                  <div className="truncate text-lg text-[#1a0dab]">{draft.seo?.metaTitle || 'Page title'}</div>
                  <div className="text-xs text-emerald-700">{window.location.host}</div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{draft.seo?.metaDescription || 'Description'}</p>
                </div>
              </div>
            )}
            {section === 'hero' && (
              <div className="grid gap-5 sm:grid-cols-2">
                {text('hero', 'badge', 'Small label above the headline', { wide: true })}
                {text('hero', 'headlineStart', 'Headline')}
                {text('hero', 'headlineAccent', 'Highlighted words', { hint: 'Shown in the highlight colour after the headline.' })}
                {text('hero', 'subtitle', 'Supporting text', { wide: true, rows: 3, max: 260 })}
                {text('hero', 'heroImageUrl', 'Background image link', { wide: true, hint: 'Optional. Leave blank to use the standard farm photo.', placeholder: 'https://… or /images/…' })}
              </div>
            )}
            {section === 'topbar' && <TopBarEditor value={draft.topBar} contacts={draft.contacts} onChange={(v) => set('topBar', v)} />}
            {section === 'figures' && <KeyFiguresEditor figures={draft.keyFigures || []} onChange={(v) => set('keyFigures', v)} />}
          </div>
        </Card>
      </div>

      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:left-[248px]">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <span className="text-sm text-slate-600">You have unsaved changes.</span>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setDraft(saved)}>Discard</Button>
              <Button loading={saving} onClick={save}>Save & publish</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
