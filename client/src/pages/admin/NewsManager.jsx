import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bold,
  CalendarClock,
  Eye,
  EyeOff,
  ExternalLink,
  Heading2,
  ImagePlus,
  List,
  ListOrdered,
  Loader2,
  Pencil,
  Plus,
  Quote,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api.js';
import ArticleBody from '../../components/ArticleBody.jsx';
import { Button, PageHeader, useFeedback } from './ui.jsx';
import { formatDate, readMinutes } from '../../utils/news.js';

/* Field limits mirror server/src/models/NewsPost.js (NEWS_LIMITS). */
const LIMITS = { title: 160, excerpt: 320, imageAlt: 160, tags: 10 };
const DEFAULT_CATEGORIES = ['Company News', 'Harvest Update', 'Market Insight', 'Sustainability', 'Logistics', 'Events'];

const STATUS_STYLES = {
  live: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  scheduled: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  draft: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};
const STATUS_LABELS = { live: 'Published', scheduled: 'Scheduled', draft: 'Draft' };

export function postStatus(post, now = Date.now()) {
  if (!post.published) return 'draft';
  return new Date(post.publishedAt).getTime() > now ? 'scheduled' : 'live';
}

/** Date -> value for <input type="datetime-local"> in the browser's time zone. */
function toLocalInput(d) {
  if (!d) return '';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const emptyDraft = () => ({
  _id: null,
  title: '',
  slug: '',
  category: 'Company News',
  excerpt: '',
  body: '',
  imageUrl: '',
  imageAlt: '',
  author: 'Kasha Export Desk',
  tags: '',
  featured: false,
  published: false,
  publishedAt: '',
});

const toDraft = (p) => ({
  ...emptyDraft(),
  ...p,
  tags: (p.tags || []).join(', '),
  publishedAt: toLocalInput(p.publishedAt),
});

const inputCls =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 outline-none transition placeholder:text-slate-400 focus:border-royal-500 focus:ring-4 focus:ring-royal-500/10';
const labelCls = 'mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600';

function Panel({ title, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}>
      {title && <h3 className="mb-4 text-sm font-bold text-navy-900">{title}</h3>}
      {children}
    </section>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                              */
/* ------------------------------------------------------------------ */

const FORMAT_ACTIONS = [
  { icon: Heading2, label: 'Section heading', prefix: '## ' },
  { icon: List, label: 'Bulleted list', prefix: '- ' },
  { icon: ListOrdered, label: 'Numbered list', prefix: '1. ' },
  { icon: Quote, label: 'Quote', prefix: '> ' },
];

function NewsEditor({ initial, categories, onCancel, onSaved, notify }) {
  const [draft, setDraft] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial._id));
  const [tab, setTab] = useState('write');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const bodyRef = useRef(null);
  const fileRef = useRef(null);

  const set = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const isNew = !draft._id;
  const status = postStatus({ ...draft, publishedAt: draft.publishedAt || new Date() });

  const autoSlug = (title) =>
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120);

  const onTitle = (title) => set(slugTouched ? { title } : { title, slug: autoSlug(title) });

  /** Prefix the current line(s) in the body textarea with a formatting marker. */
  const applyFormat = (prefix) => {
    const el = bodyRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const selected = value.slice(lineStart, end);
    const replaced = selected
      .split('\n')
      .map((line, i) => (prefix === '1. ' ? `${i + 1}. ` : prefix) + line.replace(/^(## |- |> |\d+\. )/, ''))
      .join('\n');
    const next = value.slice(0, lineStart) + replaced + value.slice(end);
    set({ body: next });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart + replaced.length, lineStart + replaced.length);
    });
  };

  const uploadCover = async (file) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiRequest('/api/admin/upload', { method: 'POST', body: form, isFormData: true, auth: true });
      set({ imageUrl: res.url, imageAlt: draft.imageAlt || draft.title });
      notify('Cover image uploaded');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const save = async (publish) => {
    setError('');
    if (!draft.title.trim() || !draft.excerpt.trim() || !draft.body.trim()) {
      setError('Title, summary and article body are required.');
      return;
    }
    setSaving(true);
    try {
      let publishedAt = draft.publishedAt ? new Date(draft.publishedAt).toISOString() : undefined;
      // Publishing with no date set (or a draft being published for the first time) goes live now.
      if (publish && (!publishedAt || (!initial.published && new Date(publishedAt) < new Date() && !draft.publishedAtEdited))) {
        publishedAt = new Date().toISOString();
      }
      const payload = {
        title: draft.title,
        slug: draft.slug,
        category: draft.category,
        excerpt: draft.excerpt,
        body: draft.body,
        imageUrl: draft.imageUrl,
        imageAlt: draft.imageAlt,
        author: draft.author,
        tags: draft.tags,
        featured: draft.featured,
        published: publish,
        ...(publishedAt ? { publishedAt } : {}),
      };
      const res = isNew
        ? await apiRequest('/api/admin/news', { method: 'POST', body: payload, auth: true })
        : await apiRequest(`/api/admin/news/${draft._id}`, { method: 'PATCH', body: payload, auth: true });
      const saved = res.item;
      const savedStatus = postStatus(saved);
      notify(
        savedStatus === 'live' ? 'Article published' : savedStatus === 'scheduled' ? `Scheduled for ${formatDate(saved.publishedAt)}` : 'Draft saved',
      );
      onSaved(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const minutes = readMinutes(draft.body);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:text-navy-900"
            aria-label="Back to all articles"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-[1.375rem] font-bold tracking-tight text-navy-900">{isNew ? 'New article' : 'Edit article'}</h1>
            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
              <StatusBadge status={isNew && !draft.published ? 'draft' : status} />
              <span>{minutes} min read</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isNew && initial.published && (
            <Button as="a" variant="ghost" icon={ExternalLink} href={`/news/${initial.slug}`} target="_blank" rel="noreferrer">
              View live
            </Button>
          )}
          <Button variant="secondary" disabled={saving} onClick={() => save(false)}>
            {initial.published ? 'Unpublish to draft' : 'Save draft'}
          </Button>
          <Button loading={saving} onClick={() => save(true)}>
            {draft.publishedAt && new Date(draft.publishedAt) > new Date() ? 'Schedule' : initial.published ? 'Update' : 'Publish'}
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <button type="button" onClick={() => setError('')} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="space-y-6">
          <Panel>
            <label className={labelCls} htmlFor="news-title">
              Headline <span className="font-normal text-slate-400">{draft.title.length}/{LIMITS.title}</span>
            </label>
            <input
              id="news-title"
              value={draft.title}
              maxLength={LIMITS.title}
              onChange={(e) => onTitle(e.target.value)}
              placeholder="e.g. Hass avocado season opens with first air shipments"
              className={`${inputCls} font-display text-lg font-bold`}
            />

            <label className={`${labelCls} mt-5`} htmlFor="news-excerpt">
              Summary <span className="font-normal text-slate-400">{draft.excerpt.length}/{LIMITS.excerpt}</span>
            </label>
            <textarea
              id="news-excerpt"
              rows={3}
              value={draft.excerpt}
              maxLength={LIMITS.excerpt}
              onChange={(e) => set({ excerpt: e.target.value })}
              placeholder="One or two sentences shown on news cards and under the headline."
              className={inputCls}
            />
          </Panel>

          <Panel className="!p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5">
              <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                {['write', 'preview'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`rounded-md px-3 py-1.5 capitalize transition ${tab === t ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === 'write' && (
                <div className="flex items-center gap-1">
                  {FORMAT_ACTIONS.map(({ icon: Icon, label, prefix }) => (
                    <button
                      key={label}
                      type="button"
                      title={label}
                      aria-label={label}
                      onClick={() => applyFormat(prefix)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {tab === 'write' ? (
              <>
                <textarea
                  ref={bodyRef}
                  rows={18}
                  value={draft.body}
                  onChange={(e) => set({ body: e.target.value })}
                  placeholder={'Write the story here.\n\nLeave a blank line between paragraphs.'}
                  className="block w-full resize-y border-0 px-5 py-4 font-mono text-[13px] leading-relaxed text-navy-900 outline-none placeholder:font-sans placeholder:text-slate-400"
                  aria-label="Article body"
                />
                <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] text-slate-500">
                  <span><Bold className="mr-1 inline h-3 w-3" />Formatting:</span>
                  <span>Blank line = new paragraph</span>
                  <span><code className="font-mono text-navy-900">## </code> heading</span>
                  <span><code className="font-mono text-navy-900">- </code> bullet</span>
                  <span><code className="font-mono text-navy-900">1. </code> numbered</span>
                  <span><code className="font-mono text-navy-900">&gt; </code> quote</span>
                </div>
              </>
            ) : (
              <div className="max-h-[640px] overflow-y-auto px-6 py-6 sm:px-10">
                {draft.title && <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">{draft.title}</h1>}
                {draft.excerpt && <p className="mt-3 text-lg text-slate-500">{draft.excerpt}</p>}
                <div className="mt-8">
                  {draft.body.trim() ? <ArticleBody body={draft.body} /> : <p className="text-sm text-slate-400">Nothing to preview yet.</p>}
                </div>
              </div>
            )}
          </Panel>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Panel title="Publishing">
            <label className={labelCls} htmlFor="news-date">
              Publish date
              <span className="font-normal text-slate-400">blank = now</span>
            </label>
            <input
              id="news-date"
              type="datetime-local"
              value={draft.publishedAt}
              onChange={(e) => set({ publishedAt: e.target.value, publishedAtEdited: true })}
              className={inputCls}
            />
            {draft.publishedAt && new Date(draft.publishedAt) > new Date() && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                <CalendarClock className="h-3.5 w-3.5" /> Goes live automatically on {formatDate(draft.publishedAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-royal-300">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => set({ featured: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-royal-600 focus:ring-royal-500"
              />
              <span>
                <span className="block text-sm font-semibold text-navy-900">Feature as lead story</span>
                <span className="block text-xs text-slate-500">Pinned to the top of the newsroom. The newest featured article wins.</span>
              </span>
            </label>
          </Panel>

          <Panel title="Cover image">
            {draft.imageUrl ? (
              <div className="group relative overflow-hidden rounded-xl">
                <img src={draft.imageUrl} alt={draft.imageAlt} className="aspect-[16/10] w-full object-cover" />
                <button
                  type="button"
                  onClick={() => set({ imageUrl: '' })}
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow hover:text-red-600"
                  aria-label="Remove cover image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 text-sm text-slate-500 transition hover:border-royal-300 hover:text-royal-600"
              >
                {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
                {uploading ? 'Uploading…' : 'Upload JPG, PNG or WebP'}
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => uploadCover(e.target.files?.[0])}
            />
            {draft.imageUrl && (
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-xs font-semibold text-royal-600 hover:underline">
                Replace image
              </button>
            )}
            <label className={`${labelCls} mt-4`} htmlFor="news-image-url">
              Or image link
            </label>
            <input
              id="news-image-url"
              value={draft.imageUrl}
              onChange={(e) => set({ imageUrl: e.target.value.trim() })}
              placeholder="https://… or /images/…"
              className={inputCls}
            />
            <label className={`${labelCls} mt-4`} htmlFor="news-image-alt">
              Image description <span className="font-normal text-slate-400">for accessibility</span>
            </label>
            <input
              id="news-image-alt"
              value={draft.imageAlt}
              maxLength={LIMITS.imageAlt}
              onChange={(e) => set({ imageAlt: e.target.value })}
              placeholder="What the photo shows"
              className={inputCls}
            />
          </Panel>

          <Panel title="Details">
            <label className={labelCls} htmlFor="news-category">
              Category
            </label>
            <input
              id="news-category"
              list="news-categories"
              value={draft.category}
              maxLength={40}
              onChange={(e) => set({ category: e.target.value })}
              className={inputCls}
            />
            <datalist id="news-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>

            <label className={`${labelCls} mt-4`} htmlFor="news-author">
              Author
            </label>
            <input id="news-author" value={draft.author} maxLength={80} onChange={(e) => set({ author: e.target.value })} className={inputCls} />

            <label className={`${labelCls} mt-4`} htmlFor="news-tags">
              Tags <span className="font-normal text-slate-400">comma separated, max {LIMITS.tags}</span>
            </label>
            <input
              id="news-tags"
              value={draft.tags}
              onChange={(e) => set({ tags: e.target.value })}
              placeholder="avocado, air freight, GCC"
              className={inputCls}
            />

            <label className={`${labelCls} mt-4`} htmlFor="news-slug">
              Page address
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 focus-within:border-royal-500 focus-within:ring-4 focus-within:ring-royal-500/10">
              <span className="pl-3.5 text-sm text-slate-400">/news/</span>
              <input
                id="news-slug"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set({ slug: e.target.value });
                }}
                className="w-full rounded-xl bg-transparent py-2.5 pr-3.5 text-sm text-navy-900 outline-none"
              />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* List                                                                */
/* ------------------------------------------------------------------ */

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Published' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'draft', label: 'Drafts' },
];

export default function NewsManager({ notify }) {
  const { confirm } = useFeedback();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/news', { auth: true })
      .then((r) => setItems(r.items || []))
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const now = Date.now();
  const counts = useMemo(() => {
    const c = { all: items.length, live: 0, scheduled: 0, draft: 0, views: 0 };
    items.forEach((p) => {
      c[postStatus(p, now)] += 1;
      c.views += p.views || 0;
    });
    return c;
  }, [items, now]);

  const categories = useMemo(
    () => [...new Set([...DEFAULT_CATEGORIES, ...items.map((p) => p.category).filter(Boolean)])],
    [items],
  );

  const visible = items.filter((p) => {
    if (filter !== 'all' && postStatus(p, now) !== filter) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return [p.title, p.excerpt, p.category, ...(p.tags || [])].some((v) => v?.toLowerCase().includes(q));
  });

  const sortByDate = (list) => [...list].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  const upsert = (saved) => {
    setItems((prev) => sortByDate(prev.some((p) => p._id === saved._id) ? prev.map((p) => (p._id === saved._id ? saved : p)) : [saved, ...prev]));
  };

  const patch = async (post, body, message) => {
    setBusyId(post._id);
    try {
      const res = await apiRequest(`/api/admin/news/${post._id}`, { method: 'PATCH', body, auth: true });
      upsert(res.item);
      notify(message);
    } catch (err) {
      notify(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const togglePublish = (post) => {
    if (post.published) return patch(post, { published: false }, 'Moved to drafts');
    // A draft goes live now, unless it was given a future date (then it is scheduled).
    const future = new Date(post.publishedAt) > new Date();
    return patch(post, future ? { published: true } : { published: true, publishedAt: new Date().toISOString() }, future ? 'Article scheduled' : 'Article published');
  };

  const remove = async (post) => {
    const ok = await confirm({ title: 'Delete this article?', text: `"${post.title}" will be removed permanently. To hide it instead, unpublish it.`, confirmLabel: 'Delete article', danger: true });
    if (!ok) return;
    setBusyId(post._id);
    try {
      await apiRequest(`/api/admin/news/${post._id}`, { method: 'DELETE', auth: true });
      setItems((prev) => prev.filter((p) => p._id !== post._id));
      notify('Article deleted');
    } catch (err) {
      notify(err.message);
    } finally {
      setBusyId(null);
    }
  };

  if (editing) {
    return (
      <NewsEditor
        key={editing._id || 'new'}
        initial={editing}
        categories={categories}
        notify={notify}
        onCancel={() => setEditing(null)}
        onSaved={(saved) => {
          upsert(saved);
          setEditing(null);
        }}
      />
    );
  }

  const stats = [
    { label: 'Published', value: counts.live, tone: 'text-emerald-600' },
    { label: 'Scheduled', value: counts.scheduled, tone: 'text-amber-600' },
    { label: 'Drafts', value: counts.draft, tone: 'text-slate-600' },
    { label: 'Total reads', value: counts.views.toLocaleString(), tone: 'text-royal-600' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="News"
        description="Write, schedule and feature the stories shown on the public News page."
        actions={<Button icon={Plus} onClick={() => setEditing(emptyDraft())}>New article</Button>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="text-[13px] font-medium text-slate-500">{s.label}</div>
            <div className={`mt-2 font-display text-[1.75rem] font-bold leading-none ${s.tone}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 transition ${filter === f.id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'}`}
              >
                {f.label} <span className="ml-0.5 text-slate-400">{counts[f.id]}</span>
              </button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles"
              className={`${inputCls} !py-2 pl-9`}
              aria-label="Search articles"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading articles…
          </div>
        ) : loadError ? (
          <div className="p-12 text-center text-sm text-red-600">{loadError}</div>
        ) : visible.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-navy-900">{items.length ? 'No articles match this view.' : 'No articles yet.'}</p>
            {!items.length && (
              <button type="button" onClick={() => setEditing(emptyDraft())} className="mt-4 text-sm font-semibold text-royal-600 hover:underline">
                Write the first story
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((post) => {
              const status = postStatus(post, now);
              const busy = busyId === post._id;
              return (
                <li key={post._id} className={`flex flex-col gap-4 p-4 transition sm:flex-row sm:items-center ${busy ? 'opacity-60' : ''}`}>
                  <button type="button" onClick={() => setEditing(toDraft(post))} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-navy-900 to-royal-800">
                      {post.imageUrl && <img src={post.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={status} />
                        {post.featured && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600">
                            <Star className="h-3 w-3 fill-current" /> Lead story
                          </span>
                        )}
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-royal-600">{post.category}</span>
                      </div>
                      <div className="mt-1 truncate font-display text-[15px] font-bold text-navy-900">{post.title}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {status === 'scheduled' ? 'Goes live ' : ''}
                        {formatDate(post.publishedAt)} · {post.author} · {(post.views || 0).toLocaleString()} reads
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                    <IconAction
                      label={post.featured ? 'Remove from lead story' : 'Make lead story'}
                      onClick={() => patch(post, { featured: !post.featured }, post.featured ? 'No longer featured' : 'Set as lead story')}
                      disabled={busy}
                      active={post.featured}
                    >
                      <Star className={`h-4 w-4 ${post.featured ? 'fill-current' : ''}`} />
                    </IconAction>
                    <IconAction label={post.published ? 'Unpublish' : 'Publish'} onClick={() => togglePublish(post)} disabled={busy}>
                      {post.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </IconAction>
                    {status === 'live' && (
                      <a
                        href={`/news/${post.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        title="View live"
                        aria-label="View live"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <IconAction label="Edit" onClick={() => setEditing(toDraft(post))} disabled={busy}>
                      <Pencil className="h-4 w-4" />
                    </IconAction>
                    <IconAction label="Delete" onClick={() => remove(post)} disabled={busy} danger>
                      <Trash2 className="h-4 w-4" />
                    </IconAction>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function IconAction({ label, onClick, disabled, active, danger, children }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-9 w-9 items-center justify-center rounded-lg transition disabled:cursor-not-allowed ${
        danger
          ? 'text-slate-500 hover:bg-red-50 hover:text-red-600'
          : active
            ? 'text-amber-500 hover:bg-amber-50'
            : 'text-slate-500 hover:bg-slate-100 hover:text-navy-900'
      }`}
    >
      {children}
    </button>
  );
}
