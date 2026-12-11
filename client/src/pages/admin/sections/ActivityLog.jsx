import { useEffect, useMemo, useState } from 'react';
import { Activity, Download, Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import { Avatar, Badge, Card, EmptyState, PageHeader, ROLE_LABELS, SearchInput, Segmented, formatDate } from '../ui.jsx';

const ACTIONS = {
  create: { tone: 'green', icon: Plus, label: 'Created' },
  update: { tone: 'blue', icon: Pencil, label: 'Updated' },
  delete: { tone: 'red', icon: Trash2, label: 'Deleted' },
  download: { tone: 'violet', icon: Download, label: 'Downloaded' },
};
const ENTITY_LABELS = { NewsPost: 'News', SiteSettings: 'Settings', QuoteRequest: 'Quote', GalleryItem: 'Gallery' };

export default function ActivityLog({ notify }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/activity', { auth: true })
      .then((r) => setLogs(r.logs || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const visible = logs.filter((l) => (action === 'all' || l.action === action) && (!query.trim() || [l.summary, l.actorName, l.entityType].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase()))));

  const days = useMemo(() => {
    const groups = [];
    visible.forEach((l) => {
      const day = formatDate(l.createdAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const last = groups[groups.length - 1];
      if (last?.day === day) last.items.push(l);
      else groups.push({ day, items: [l] });
    });
    return groups;
  }, [visible]);

  return (
    <div>
      <PageHeader title="Activity log" description="The latest 100 changes made by staff, newest first." />
      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Segmented
            value={action}
            onChange={setAction}
            options={[{ value: 'all', label: 'All', count: logs.length }, ...Object.entries(ACTIONS).map(([value, a]) => ({ value, label: a.label, count: logs.filter((l) => l.action === value).length }))]}
          />
          <SearchInput value={query} onChange={setQuery} placeholder="Search activity" className="lg:w-72" />
        </div>
        {loading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-50" />)}</div>
        ) : days.length === 0 ? (
          <EmptyState icon={Activity} title="No activity found" />
        ) : (
          days.map(({ day, items }) => (
            <section key={day}>
              <h2 className="sticky top-16 z-10 border-b border-slate-100 bg-slate-50/95 px-5 py-2 text-xs font-semibold text-slate-500 backdrop-blur">{day}</h2>
              <ul className="divide-y divide-slate-100">
                {items.map((l) => {
                  const a = ACTIONS[l.action] || { tone: 'gray', icon: Activity, label: l.action };
                  const Icon = a.icon;
                  return (
                    <li key={l._id} className="flex items-center gap-4 px-5 py-3">
                      <span className="w-12 shrink-0 text-xs tabular-nums text-slate-400">{formatDate(l.createdAt, { hour: '2-digit', minute: '2-digit' })}</span>
                      <Avatar name={l.actorName || 'System'} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-navy-900">{l.summary.replace(/\s*\[.*?\]/g, '')}</div>
                        <div className="truncate text-xs text-slate-400">
                          {(l.actorName || 'System').replace(/\s*\[.*?\]/g, '')} · {ROLE_LABELS[l.actorRole] || l.actorRole}
                        </div>
                      </div>
                      <span className="hidden text-xs text-slate-400 sm:block">{ENTITY_LABELS[l.entityType] || l.entityType}</span>
                      <Badge tone={a.tone}>
                        <Icon className="h-3 w-3" /> {a.label}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </Card>
    </div>
  );
}
