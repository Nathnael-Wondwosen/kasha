import { useState } from 'react';
import { ArrowRight, Briefcase, FileText, Inbox, Newspaper, Package, Palette, Plus, Sparkles, UserPlus } from 'lucide-react';
import { Avatar, Button, Card, CardHeader, EmptyState, PageHeader, StatCard, StatusBadge, formatDate, timeAgo } from '../ui.jsx';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};
const can = (user, ...roles) => user.role === 'super_admin' || roles.includes(user.role);

/** Single-series bar chart (one hue, recessive grid, per-bar tooltip). */
function WeeklyBars({ data }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(4, ...data.map((d) => d.count));
  const ticks = [max, Math.round(max / 2), 0];
  return (
    <div className="px-5 pb-5 pt-4">
      <div className="relative flex h-48 gap-3">
        <div className="flex w-6 flex-col justify-between text-right text-[11px] tabular-nums text-slate-400" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {t}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => (
              <div key={t} className="border-t border-dashed border-slate-100 last:border-solid last:border-slate-200" />
            ))}
          </div>
          <div className="relative flex h-full items-end gap-[6px]">
            {data.map((d, i) => {
              const label = `Week of ${formatDate(d.weekStart, { day: 'numeric', month: 'short' })}`;
              return (
                <div
                  key={d.weekStart}
                  className="group relative flex h-full flex-1 items-end"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  aria-label={`${label}: ${d.count} order requests`}
                >
                  <div
                    className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-royal-600' : 'bg-royal-500/80'}`}
                    style={{ height: d.count ? `${Math.max(3, (d.count / max) * 100)}%` : '2px', opacity: d.count ? 1 : 0.35 }}
                  />
                  {hover === i && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-navy-950 px-2.5 py-1.5 text-xs text-white shadow-lg">
                      <div className="text-slate-400">{label}</div>
                      <div className="font-semibold">
                        {d.count} request{d.count === 1 ? '' : 's'}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="ml-9 mt-2 flex gap-[6px] text-[11px] text-slate-400" aria-hidden="true">
        {data.map((d, i) => (
          <span key={d.weekStart} className="flex-1 text-center">
            {i % 2 === 0 || data.length <= 6 ? formatDate(d.weekStart, { day: 'numeric', month: 'short' }) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

const PIPELINE = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'won', label: 'Won' },
  { id: 'lost', label: 'Lost' },
];

function Pipeline({ counts = {}, onOpen }) {
  const total = PIPELINE.reduce((n, s) => n + (counts[s.id] || 0), 0);
  const closed = (counts.won || 0) + (counts.lost || 0);
  return (
    <div className="space-y-3.5 px-5 py-4">
      {PIPELINE.map((s) => {
        const n = counts[s.id] || 0;
        return (
          <button key={s.id} type="button" onClick={onOpen} className="block w-full text-left">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-medium text-slate-600">{s.label}</span>
              <span className="tabular-nums font-semibold text-navy-900">{n}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-royal-500" style={{ width: total ? `${(n / total) * 100}%` : 0 }} />
            </div>
          </button>
        );
      })}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-[13px]">
        <span className="text-slate-500">Win rate (closed requests)</span>
        <span className="font-semibold text-navy-900">{closed ? `${Math.round(((counts.won || 0) / closed) * 100)}%` : '—'}</span>
      </div>
    </div>
  );
}

export default function Overview({ user, overview, go }) {
  const c = overview?.counts || {};
  const firstName = user.name.replace(/\s*\[.*?\]/g, '').split(' ')[0];
  const sales = can(user, 'sales');
  const content = can(user, 'content_editor');
  const hr = can(user, 'hr');

  const stats = [
    sales && { label: 'New order requests', value: c.newQuotes, icon: FileText, tone: 'blue', hint: `${c.totalQuotes ?? 0} in total`, to: 'quotes' },
    can(user, 'sales', 'content_editor') && { label: 'Unread messages', value: c.unreadMessages, icon: Inbox, tone: 'violet', hint: 'From the contact form', to: 'messages' },
    hr && { label: 'New applications', value: c.recentApplications, icon: Briefcase, tone: 'amber', hint: `${c.openVacancies ?? 0} open vacancies`, to: 'careers' },
    content && { label: 'Live news articles', value: c.liveNews, icon: Newspaper, tone: 'green', hint: `${c.draftNews ?? 0} drafts`, to: 'news' },
    content && !hr && { label: 'Active products', value: c.activeProducts, icon: Package, tone: 'slate', hint: 'In the public catalogue', to: 'catalogue' },
  ].filter(Boolean).slice(0, 4);

  const actions = [
    content && { label: 'Write a news article', icon: Newspaper, to: 'news' },
    content && { label: 'Add a product', icon: Package, to: 'catalogue' },
    hr && { label: 'Post a vacancy', icon: Briefcase, to: 'careers' },
    content && { label: 'Customise appearance', icon: Palette, to: 'appearance' },
    user.role === 'super_admin' && { label: 'Invite a staff user', icon: UserPlus, to: 'users' },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${firstName}`}
        description={`Here is what is happening across the website · ${formatDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}`}
        actions={
          <Button as="a" href="/" target="_blank" rel="noreferrer" variant="secondary" icon={Sparkles}>
            View website
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} value={overview ? s.value ?? 0 : '—'} onClick={() => go(s.to)} />
        ))}
      </div>

      {sales && (
        <div className="grid gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader title="Order requests per week" description="Last 8 weeks, all products" action={<Button size="sm" variant="ghost" onClick={() => go('quotes')}>Open <ArrowRight className="h-3.5 w-3.5" /></Button>} />
            {overview?.quotesByWeek ? <WeeklyBars data={overview.quotesByWeek} /> : <div className="m-5 h-48 animate-pulse rounded-lg bg-slate-50" />}
          </Card>
          <Card>
            <CardHeader title="Sales pipeline" description="Order requests by status" />
            <Pipeline counts={overview?.quotePipeline} onOpen={() => go('quotes')} />
          </Card>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        {sales && (
          <Card className="xl:col-span-2">
            <CardHeader title="Latest order requests" action={<Button size="sm" variant="ghost" onClick={() => go('quotes')}>View all</Button>} />
            {overview?.latestQuotes?.length ? (
              <ul className="divide-y divide-slate-100">
                {overview.latestQuotes.map((q) => (
                  <li key={q._id}>
                    <button type="button" onClick={() => go('quotes')} className="flex w-full items-center gap-4 px-5 py-3 text-left hover:bg-slate-50/80">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-navy-900">{q.company}</span>
                          <span className="font-mono text-[11px] text-slate-400">{q.referenceCode}</span>
                        </div>
                        <div className="truncate text-xs text-slate-500">
                          {[q.productName, q.destination].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      <StatusBadge status={q.status} />
                      <span className="hidden w-20 text-right text-xs text-slate-400 sm:block">{timeAgo(q.createdAt)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={FileText} title="No order requests yet" text="Requests submitted on the website appear here." />
            )}
          </Card>
        )}

        {hr && (
          <Card className={sales ? '' : 'xl:col-span-2'}>
            <CardHeader title="Latest applications" action={<Button size="sm" variant="ghost" onClick={() => go('careers')}>View all</Button>} />
            {overview?.latestApplications?.length ? (
              <ul className="divide-y divide-slate-100">
                {overview.latestApplications.map((a) => (
                  <li key={a._id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={a.fullName} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-navy-900">{a.fullName}</div>
                      <div className="truncate text-xs text-slate-500">{a.vacancyId?.title || 'Vacancy removed'}</div>
                    </div>
                    <StatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Briefcase} title="No applications yet" />
            )}
          </Card>
        )}

        {!sales && can(user, 'content_editor') && (
          <Card className={hr ? '' : 'xl:col-span-2'}>
            <CardHeader title="Latest messages" action={<Button size="sm" variant="ghost" onClick={() => go('messages')}>Open inbox</Button>} />
            {overview?.latestMessages?.length ? (
              <ul className="divide-y divide-slate-100">
                {overview.latestMessages.map((m) => (
                  <li key={m._id} className="flex items-center gap-3 px-5 py-3">
                    <Avatar name={m.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-navy-900">{m.subject}</div>
                      <div className="truncate text-xs text-slate-500">{m.name} · {timeAgo(m.createdAt)}</div>
                    </div>
                    <StatusBadge status={m.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Inbox} title="Inbox is empty" />
            )}
          </Card>
        )}

        {actions.length > 0 && (
          <Card>
            <CardHeader title="Quick actions" />
            <ul className="p-2">
              {actions.map(({ label, icon: Icon, to }) => (
                <li key={label}>
                  <button type="button" onClick={() => go(to)} className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 group-hover:bg-royal-50 group-hover:text-royal-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="flex-1 font-medium">{label}</span>
                    <Plus className="h-4 w-4 text-slate-300 group-hover:text-royal-600" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
