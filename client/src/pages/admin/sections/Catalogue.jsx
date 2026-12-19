import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Package, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Drawer,
  EmptyState,
  Field,
  IconButton,
  Input,
  PageHeader,
  SearchInput,
  Segmented,
  Select,
  Textarea,
  Toggle,
  cx,
  uploadImage,
  useFeedback,
} from '../ui.jsx';

export const CATEGORIES = [
  { value: 'fruits', label: 'Fruits' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'coffee_pulses', label: 'Coffee & pulses' },
  { value: 'herbs_spices', label: 'Herbs & spices' },
  { value: 'industrial', label: 'Industrial plant' },
];
const catLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label || v;
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const EMPTY = {
  name: '', slug: '', category: 'fruits', origin: '', grade: 'Export Grade A', shortDescription: '', packaging: '', minOrder: '',
  specification: '', hsCode: '', shelfLife: '', storageTemp: '', seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], imageUrl: '', featured: false, active: true,
};
const FIELDS = Object.keys(EMPTY);

function SeasonStrip({ months = [] }) {
  return (
    <div className="flex gap-[2px]" aria-label={`In season: ${months.map((m) => MONTH_NAMES[m - 1]).join(', ') || 'none'}`}>
      {MONTHS.map((_, i) => (
        <span key={i} className={cx('h-3 w-1.5 rounded-[2px]', months.includes(i + 1) ? 'bg-leaf-500' : 'bg-slate-200')} />
      ))}
    </div>
  );
}

function ProductForm({ initial, onClose, onSaved, notify }) {
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial._id));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const toggleMonth = (m) => set({ seasonMonths: form.seasonMonths.includes(m) ? form.seasonMonths.filter((x) => x !== m) : [...form.seasonMonths, m].sort((a, b) => a - b) });

  const upload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      set({ imageUrl: await uploadImage(apiRequest, file) });
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.seasonMonths.length) return setError('Select at least one month in season.');
    setSaving(true);
    try {
      const body = Object.fromEntries(FIELDS.map((k) => [k, typeof form[k] === 'string' ? form[k].trim() : form[k]]));
      body.slug = slugify(body.slug || body.name);
      const res = form._id
        ? await apiRequest(`/api/admin/products/${form._id}`, { method: 'PATCH', body, auth: true })
        : await apiRequest('/api/admin/products', { method: 'POST', body, auth: true });
      notify(form._id ? 'Product updated' : 'Product added');
      onSaved(res.item);
    } catch (err) {
      setError(/duplicate|E11000/i.test(err.message) ? 'Another product already uses this page address (slug).' : err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open
      onClose={onClose}
      width="max-w-2xl"
      title={form._id ? 'Edit product' : 'Add product'}
      description="Shown in the public export catalogue."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="product-form" loading={saving}>{form._id ? 'Save changes' : 'Add product'}</Button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="space-y-6">
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" required htmlFor="p-name" className="sm:col-span-2">
            <Input id="p-name" required value={form.name} onChange={(e) => set(slugTouched ? { name: e.target.value } : { name: e.target.value, slug: slugify(e.target.value) })} placeholder="e.g. Hass Avocado" />
          </Field>
          <Field label="Category" required htmlFor="p-cat">
            <Select id="p-cat" value={form.category} onChange={(e) => set({ category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          </Field>
          <Field label="Origin" required={form.category !== 'industrial'} htmlFor="p-origin">
            <Input id="p-origin" required={form.category !== 'industrial'} value={form.origin} onChange={(e) => set({ origin: e.target.value })} placeholder="e.g. Sidama, Jimma" />
          </Field>
          <Field label="Short description" required htmlFor="p-desc" className="sm:col-span-2">
            <Textarea id="p-desc" required rows={3} value={form.shortDescription} onChange={(e) => set({ shortDescription: e.target.value })} />
          </Field>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-navy-900">Trade details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Packaging" required={form.category !== 'industrial'} htmlFor="p-pack"><Input id="p-pack" required={form.category !== 'industrial'} value={form.packaging} onChange={(e) => set({ packaging: e.target.value })} placeholder="4 kg cartons" /></Field>
            <Field label="Minimum order" required={form.category !== 'industrial'} htmlFor="p-moq"><Input id="p-moq" required={form.category !== 'industrial'} value={form.minOrder} onChange={(e) => set({ minOrder: e.target.value })} placeholder="5 MT" /></Field>
            <Field label="Specifications / capacity" htmlFor="p-spec" className="sm:col-span-2"><Input id="p-spec" value={form.specification} onChange={(e) => set({ specification: e.target.value })} /></Field>
            <Field label="Grade" htmlFor="p-grade"><Input id="p-grade" value={form.grade} onChange={(e) => set({ grade: e.target.value })} /></Field>
            <Field label="HS code" htmlFor="p-hs"><Input id="p-hs" value={form.hsCode} onChange={(e) => set({ hsCode: e.target.value })} placeholder="0804.40" /></Field>
            <Field label="Shelf life" htmlFor="p-shelf"><Input id="p-shelf" value={form.shelfLife} onChange={(e) => set({ shelfLife: e.target.value })} placeholder="3–4 weeks" /></Field>
            <Field label="Storage temperature" htmlFor="p-temp"><Input id="p-temp" value={form.storageTemp} onChange={(e) => set({ storageTemp: e.target.value })} placeholder="5–7 °C" /></Field>
          </div>
        </div>

        <Field label="Months in season" hint="Drives the seasonal calendar on the home page.">
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {MONTH_NAMES.map((m, i) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleMonth(i + 1)}
                aria-pressed={form.seasonMonths.includes(i + 1)}
                className={cx('rounded-lg border py-2 text-xs font-semibold transition', form.seasonMonths.includes(i + 1) ? 'border-leaf-500 bg-leaf-500/15 text-navy-900' : 'border-slate-200 text-slate-400 hover:border-slate-300')}
              >
                {m}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Product image">
          <div className="flex items-start gap-4">
            <div className="relative flex h-24 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {form.imageUrl ? <img src={form.imageUrl} alt="" className="h-full w-full object-cover" /> : uploading ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : <ImagePlus className="h-5 w-5 text-slate-300" />}
              {form.imageUrl && (
                <button type="button" onClick={() => set({ imageUrl: '' })} className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-slate-600 shadow hover:text-red-600" aria-label="Remove image">
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Button size="sm" variant="secondary" icon={ImagePlus} loading={uploading} onClick={() => fileRef.current?.click()}>Upload image</Button>
              <Input value={form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value.trim() })} placeholder="or paste an image link" aria-label="Image link" />
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
            </div>
          </div>
        </Field>

        <div className="space-y-4 rounded-lg border border-slate-200 p-4">
          <Toggle checked={form.active} onChange={(v) => set({ active: v })} label="Visible in catalogue" description="Hidden products stay saved but do not appear on the website." />
          <Toggle checked={form.featured} onChange={(v) => set({ featured: v })} label="Feature on home page" description="Featured products appear in the home page showcase." />
        </div>

        <Field label="Page address" htmlFor="p-slug" hint="Used in links. Generated from the name.">
          <Input id="p-slug" value={form.slug} onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value }); }} />
        </Field>
      </form>
    </Drawer>
  );
}

export default function Catalogue({ notify, refreshBootstrap }) {
  const { confirm } = useFeedback();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/products', { auth: true })
      .then((r) => setItems(r.items || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const upsert = (item) => {
    setItems((prev) => (prev.some((p) => p._id === item._id) ? prev.map((p) => (p._id === item._id ? item : p)) : [...prev, item].sort((a, b) => a.name.localeCompare(b.name))));
    refreshBootstrap();
  };

  const patch = async (p, body, message) => {
    try {
      const res = await apiRequest(`/api/admin/products/${p._id}`, { method: 'PATCH', body, auth: true });
      upsert(res.item);
      notify(message);
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const remove = async (p) => {
    const ok = await confirm({ title: `Delete ${p.name}?`, text: 'The product is removed from the catalogue permanently. To hide it temporarily, switch off "Visible" instead.', confirmLabel: 'Delete product', danger: true });
    if (!ok) return;
    try {
      await apiRequest(`/api/admin/products/${p._id}`, { method: 'DELETE', auth: true });
      setItems((prev) => prev.filter((x) => x._id !== p._id));
      refreshBootstrap();
      notify('Product deleted');
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const visible = items.filter((p) => (category === 'all' || p.category === category) && (!query.trim() || [p.name, p.origin, p.slug].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase()))));

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (p) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-12 shrink-0 overflow-hidden rounded-md bg-slate-100">{p.imageUrl && <img src={p.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />}</div>
          <div className="min-w-0">
            <div className="truncate font-semibold text-navy-900">{p.name.replace(/\s*\[.*?\]/g, '')}</div>
            <div className="truncate text-xs text-slate-400">{p.origin}</div>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (p) => <Badge tone="gray">{catLabel(p.category)}</Badge> },
    { key: 'moq', header: 'MOQ', render: (p) => <span className="whitespace-nowrap">{p.minOrder}</span> },
    { key: 'season', header: 'Season', render: (p) => <SeasonStrip months={p.seasonMonths} /> },
    {
      key: 'featured',
      header: 'Featured',
      render: (p) => (
        <IconButton
          label={p.featured ? 'Remove from home page' : 'Feature on home page'}
          icon={Star}
          className={p.featured ? '!text-amber-500 [&_svg]:fill-current' : ''}
          onClick={(e) => { e.stopPropagation(); patch(p, { featured: !p.featured }, p.featured ? 'Removed from home page' : 'Featured on home page'); }}
        />
      ),
    },
    {
      key: 'active',
      header: 'Visible',
      render: (p) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Toggle checked={p.active} onChange={(v) => patch(p, { active: v }, v ? 'Product visible' : 'Product hidden')} label={undefined} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (p) => (
        <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <IconButton label="Edit" icon={Pencil} onClick={() => setEditing({ ...EMPTY, ...p })} />
          <IconButton label="Delete" icon={Trash2} tone="danger" onClick={() => remove(p)} />
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Products" description="The export catalogue shown on the website." actions={<Button icon={Plus} onClick={() => setEditing({ ...EMPTY })}>Add product</Button>} />
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            value={category}
            onChange={setCategory}
            options={[{ value: 'all', label: 'All', count: items.length }, ...CATEGORIES.map((c) => ({ ...c, count: items.filter((p) => p.category === c.value).length }))]}
          />
          <SearchInput value={query} onChange={setQuery} placeholder="Search products" className="lg:w-72" />
        </div>
        <DataTable
          columns={columns}
          rows={visible}
          loading={loading}
          onRowClick={(p) => setEditing({ ...EMPTY, ...p })}
          empty={<EmptyState icon={Package} title={items.length ? 'No products match' : 'No products yet'} action={!items.length && <Button icon={Plus} onClick={() => setEditing({ ...EMPTY })}>Add the first product</Button>} />}
        />
      </Card>
      {editing && (
        <ProductForm
          key={editing._id || 'new'}
          initial={editing}
          notify={notify}
          onClose={() => setEditing(null)}
          onSaved={(item) => {
            upsert(item);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
