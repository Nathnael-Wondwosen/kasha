import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Mail, UserCheck } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import {
  Avatar,
  Button,
  Card,
  DataTable,
  Drawer,
  EmptyState,
  Field,
  PageHeader,
  SearchInput,
  Segmented,
  StatusBadge,
  Textarea,
  cx,
  formatDate,
  timeAgo,
} from '../ui.jsx';

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

function toCsv(rows) {
  const cols = ['referenceCode', 'createdAt', 'status', 'company', 'organizationType', 'buyerName', 'email', 'phone', 'category', 'productName', 'destination', 'notes'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

function QuoteDrawer({ quote, user, onClose, onSave }) {
  const [notes, setNotes] = useState(quote.internalNotes || '');
  const [saving, setSaving] = useState(false);
  const save = async (patch) => {
    setSaving(true);
    try {
      await onSave(quote, patch);
    } finally {
      setSaving(false);
    }
  };
  const mine = quote.assignedTo && String(quote.assignedTo._id || quote.assignedTo) === String(user.id || user._id);
  const rows = [
    ['Buyer', `${quote.buyerName}, ${quote.company}`],
    ['Email', <a key="e" href={`mailto:${quote.email}`} className="text-royal-600 hover:underline">{quote.email}</a>],
    ['Phone', quote.phone || '—'],
    ['Organization type', quote.organizationType || '—'],
    ['Category', quote.category || '—'],
    ['Products & quantity', <span key="p" className="whitespace-pre-wrap">{[quote.productName, quote.quantity && `${quote.quantity} ${quote.unit || ''}`].filter(Boolean).join(' · ')}</span>],
    ['Delivery & timeline', quote.destination || '—'],
    ['Received', `${formatDate(quote.createdAt, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`],
  ];

  return (
    <Drawer
      open
      onClose={onClose}
      title={quote.company}
      description={quote.referenceCode}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button as="a" href={`mailto:${quote.email}?subject=${encodeURIComponent(`Re: Order request ${quote.referenceCode}`)}`} icon={Mail}>
            Reply by email
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div>
          <div className="mb-2 text-[13px] font-medium text-slate-700">Status</div>
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={saving}
                onClick={() => s !== quote.status && save({ status: s })}
                className={cx(
                  'rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition',
                  s === quote.status ? 'border-royal-600 bg-royal-600 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-royal-300',
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
          <div className="flex items-center gap-3">
            {quote.assignedTo ? <Avatar name={quote.assignedTo.name || '?'} size="sm" /> : <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-400"><UserCheck className="h-3.5 w-3.5" /></span>}
            <div className="text-sm">
              <div className="text-xs text-slate-500">Assigned to</div>
              <div className="font-medium text-navy-900">{quote.assignedTo?.name?.replace(/\s*\[.*?\]/g, '') || 'Nobody yet'}</div>
            </div>
          </div>
          {mine ? (
            <Button size="sm" variant="ghost" disabled={saving} onClick={() => save({ assignedTo: null })}>
              Unassign
            </Button>
          ) : (
            <Button size="sm" variant="secondary" disabled={saving} onClick={() => save({ assignedTo: user.id || user._id })}>
              Assign to me
            </Button>
          )}
        </div>

        <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 gap-3 px-4 py-2.5 text-sm">
              <dt className="text-slate-500">{k}</dt>
              <dd className="col-span-2 break-words font-medium text-navy-900">{v}</dd>
            </div>
          ))}
        </dl>

        {quote.notes && (
          <div>
            <div className="mb-1.5 text-[13px] font-medium text-slate-700">Buyer notes</div>
            <p className="whitespace-pre-wrap rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">{quote.notes}</p>
          </div>
        )}

        <Field label="Internal notes" hint="Only visible to staff." htmlFor="q-notes">
          <Textarea id="q-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pricing, follow-ups, buyer preferences…" />
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="secondary" loading={saving} disabled={notes === (quote.internalNotes || '')} onClick={() => save({ internalNotes: notes })}>
              Save notes
            </Button>
          </div>
        </Field>
      </div>
    </Drawer>
  );
}

export default function Quotes({ user, notify, refreshCounts }) {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/quotes', { auth: true })
      .then((r) => setQuotes(r.quotes || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const counts = useMemo(() => Object.fromEntries(['all', ...STATUSES].map((s) => [s, s === 'all' ? quotes.length : quotes.filter((q) => q.status === s).length])), [quotes]);
  const visible = quotes.filter((q) => {
    if (status !== 'all' && q.status !== status) return false;
    const t = query.trim().toLowerCase();
    return !t || [q.referenceCode, q.company, q.buyerName, q.email, q.productName, q.destination].some((v) => v?.toLowerCase().includes(t));
  });
  const open = quotes.find((q) => q._id === openId);

  const save = async (quote, patch) => {
    try {
      const res = await apiRequest(`/api/admin/quotes/${quote._id}`, { method: 'PATCH', body: patch, auth: true });
      setQuotes((prev) => prev.map((q) => (q._id === quote._id ? res.quote : q)));
      notify(patch.status ? `Marked as ${patch.status}` : patch.internalNotes !== undefined ? 'Notes saved' : 'Assignment updated');
      refreshCounts();
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(visible)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: `order-requests-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const columns = [
    {
      key: 'ref',
      header: 'Request',
      render: (q) => (
        <div>
          <div className="font-semibold text-navy-900">{q.company}</div>
          <div className="font-mono text-[11px] text-slate-400">{q.referenceCode}</div>
        </div>
      ),
    },
    { key: 'buyer', header: 'Contact', render: (q) => <div><div className="text-navy-900">{q.buyerName}</div><div className="text-xs text-slate-400">{q.email}</div></div> },
    { key: 'product', header: 'Products', render: (q) => <div><div className="line-clamp-2 max-w-xs text-navy-900">{q.productName}</div><div className="text-xs text-slate-400">{q.category}</div></div> },
    { key: 'dest', header: 'Delivery', render: (q) => <div className="line-clamp-2 max-w-[14rem]">{q.destination || '—'}</div> },
    { key: 'owner', header: 'Owner', render: (q) => (q.assignedTo ? <span className="flex items-center gap-2"><Avatar name={q.assignedTo.name || '?'} size="sm" /></span> : <span className="text-slate-300">—</span>) },
    { key: 'status', header: 'Status', render: (q) => <StatusBadge status={q.status} /> },
    { key: 'date', header: 'Received', className: 'text-right', render: (q) => <span className="whitespace-nowrap text-xs text-slate-500">{timeAgo(q.createdAt)}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Order requests"
        description="Orders and quote requests submitted through the website."
        actions={<Button variant="secondary" icon={Download} onClick={exportCsv} disabled={!visible.length}>Export CSV</Button>}
      />
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented value={status} onChange={setStatus} options={['all', ...STATUSES].map((s) => ({ value: s, label: s === 'all' ? 'All' : s[0].toUpperCase() + s.slice(1), count: counts[s] }))} />
          <SearchInput value={query} onChange={setQuery} placeholder="Search company, product, reference" className="lg:w-80" />
        </div>
        <DataTable
          columns={columns}
          rows={visible}
          loading={loading}
          onRowClick={(q) => setOpenId(q._id)}
          selectedKey={openId}
          empty={<EmptyState icon={FileText} title={quotes.length ? 'No requests match this view' : 'No order requests yet'} text={quotes.length ? 'Try another status or search term.' : 'Requests submitted on the website will appear here.'} />}
        />
      </Card>
      {open && <QuoteDrawer key={open._id + open.updatedAt} quote={open} user={user} onClose={() => setOpenId(null)} onSave={save} />}
    </div>
  );
}
