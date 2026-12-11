import { useEffect, useMemo, useState } from 'react';
import { Archive, ArrowLeft, Building2, Inbox, Mail, MailOpen, Phone } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import { Avatar, Button, Card, EmptyState, PageHeader, SearchInput, Segmented, StatusBadge, cx, formatDate, timeAgo } from '../ui.jsx';

const FILTERS = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'unread', label: 'Unread' },
  { value: 'replied', label: 'Replied' },
  { value: 'archived', label: 'Archived' },
];

export default function Messages({ notify, refreshCounts }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('inbox');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    apiRequest('/api/admin/messages', { auth: true })
      .then((r) => setMessages(r.messages || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const setStatus = async (msg, status, silent = false) => {
    try {
      const res = await apiRequest(`/api/admin/messages/${msg._id}`, { method: 'PATCH', body: { status }, auth: true });
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? res.message : m)));
      if (!silent) notify(status === 'archived' ? 'Message archived' : `Marked as ${status}`);
      refreshCounts();
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const openMessage = (m) => {
    setOpenId(m._id);
    if (m.status === 'unread') setStatus(m, 'read', true);
  };

  const counts = useMemo(
    () => ({
      inbox: messages.filter((m) => m.status !== 'archived').length,
      unread: messages.filter((m) => m.status === 'unread').length,
      replied: messages.filter((m) => m.status === 'replied').length,
      archived: messages.filter((m) => m.status === 'archived').length,
    }),
    [messages],
  );

  const visible = messages.filter((m) => {
    if (filter === 'inbox' ? m.status === 'archived' : m.status !== filter) return false;
    const t = query.trim().toLowerCase();
    return !t || [m.name, m.email, m.company, m.subject, m.message].some((v) => v?.toLowerCase().includes(t));
  });
  const open = messages.find((m) => m._id === openId);

  return (
    <div>
      <PageHeader title="Messages" description="Enquiries sent through the website contact form." />
      <Card className="overflow-hidden">
        <div className="grid min-h-[620px] lg:grid-cols-[380px_minmax(0,1fr)]">
          {/* List */}
          <div className={cx('flex flex-col border-slate-100 lg:border-r', open && 'hidden lg:flex')}>
            <div className="space-y-3 border-b border-slate-100 p-4">
              <Segmented size="sm" value={filter} onChange={setFilter} options={FILTERS.map((f) => ({ ...f, count: counts[f.value] }))} />
              <SearchInput value={query} onChange={setQuery} placeholder="Search messages" />
            </div>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto">
              {loading &&
                Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="space-y-2 p-4">
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" />
                  </li>
                ))}
              {!loading &&
                visible.map((m) => (
                  <li key={m._id}>
                    <button
                      type="button"
                      onClick={() => openMessage(m)}
                      className={cx('flex w-full gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50', openId === m._id && 'bg-royal-50/60 hover:bg-royal-50/60')}
                    >
                      <Avatar name={m.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={cx('truncate text-sm', m.status === 'unread' ? 'font-semibold text-navy-900' : 'font-medium text-slate-700')}>{m.name}</span>
                          <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(m.createdAt)}</span>
                        </div>
                        <div className={cx('truncate text-[13px]', m.status === 'unread' ? 'font-medium text-navy-900' : 'text-slate-600')}>{m.subject}</div>
                        <div className="truncate text-xs text-slate-400">{m.message}</div>
                      </div>
                      {m.status === 'unread' && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-royal-600" aria-label="Unread" />}
                    </button>
                  </li>
                ))}
            </ul>
            {!loading && visible.length === 0 && <EmptyState icon={Inbox} title="No messages here" text={query ? 'Try another search.' : 'New enquiries will appear here.'} />}
          </div>

          {/* Detail */}
          <div className={cx('flex flex-col', !open && 'hidden lg:flex')}>
            {open ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
                  <button type="button" onClick={() => setOpenId(null)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy-900 lg:hidden">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <StatusBadge status={open.status} />
                  <div className="ml-auto flex flex-wrap gap-2">
                    <Button size="sm" variant="ghost" icon={MailOpen} onClick={() => setStatus(open, 'unread')} disabled={open.status === 'unread'}>
                      Mark unread
                    </Button>
                    <Button size="sm" variant="ghost" icon={Archive} onClick={() => setStatus(open, 'archived')} disabled={open.status === 'archived'}>
                      Archive
                    </Button>
                    <Button
                      size="sm"
                      as="a"
                      href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}
                      icon={Mail}
                      onClick={() => open.status !== 'replied' && setStatus(open, 'replied', true)}
                    >
                      Reply
                    </Button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto px-6 py-6">
                  <h2 className="text-lg font-semibold text-navy-900">{open.subject}</h2>
                  <div className="mt-4 flex items-start gap-3">
                    <Avatar name={open.name} />
                    <div className="min-w-0 text-sm">
                      <div className="font-semibold text-navy-900">{open.name}</div>
                      <a href={`mailto:${open.email}`} className="text-royal-600 hover:underline">{open.email}</a>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        {open.company && <span className="inline-flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{open.company}</span>}
                        {open.phone && <span className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{open.phone}</span>}
                        <span>{formatDate(open.createdAt, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-6 max-w-3xl whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">{open.message}</p>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center">
                <EmptyState icon={Mail} title="Select a message" text="Choose a message from the list to read it." />
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
