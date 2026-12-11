/* Shared building blocks for the admin dashboard: one visual language across every page. */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, Search, X, XCircle } from 'lucide-react';

export const cx = (...c) => c.filter(Boolean).join(' ');

export const ROLE_LABELS = { super_admin: 'Super admin', content_editor: 'Content editor', sales: 'Sales', hr: 'HR' };

/* ---------------------------------- dates ---------------------------------- */

export function formatDate(d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!d) return '—';
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', opts);
}
export function timeAgo(d) {
  if (!d) return '—';
  const s = Math.round((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 7) return `${days} d ago`;
  return formatDate(d);
}

/* --------------------------------- buttons --------------------------------- */

const BTN = {
  primary: 'bg-royal-600 text-white shadow-sm hover:bg-royal-700 disabled:bg-royal-300',
  secondary: 'border border-slate-200 bg-white text-slate-700 shadow-sm hover:bg-slate-50 hover:text-navy-900',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-navy-900',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700',
  dangerGhost: 'text-red-600 hover:bg-red-50',
};
const SIZE = { sm: 'h-8 px-3 text-xs gap-1.5', md: 'h-9 px-3.5 text-sm gap-2', lg: 'h-10 px-4 text-sm gap-2' };

export function Button({ variant = 'primary', size = 'md', icon: Icon, loading, className, children, as: Tag = 'button', ...props }) {
  return (
    <Tag
      {...(Tag === 'button' ? { type: props.type || 'button' } : {})}
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        BTN[variant],
        SIZE[size],
        className,
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon && <Icon className="h-4 w-4" />}
      {children}
    </Tag>
  );
}

export function IconButton({ label, icon: Icon, tone = 'default', className, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...props}
      className={cx(
        'inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        tone === 'danger' ? 'text-slate-400 hover:bg-red-50 hover:text-red-600' : 'text-slate-400 hover:bg-slate-100 hover:text-navy-900',
        className,
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/* ---------------------------------- layout --------------------------------- */

export function PageHeader({ title, description, actions, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[1.375rem] font-bold tracking-tight text-navy-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children, padded = false, ...props }) {
  return (
    <div {...props} className={cx('rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]', padded && 'p-5', className)}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cx('flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4', className)}>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-navy-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const TONE_ICON = {
  blue: 'bg-royal-50 text-royal-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-600',
};

export function StatCard({ label, value, icon: Icon, tone = 'blue', hint, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cx(
        'group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)]',
        onClick && 'transition hover:border-royal-200 hover:shadow-md',
      )}
    >
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-slate-500">{label}</div>
        <div className="mt-2 font-display text-[1.75rem] font-bold leading-none tracking-tight text-navy-900">{value ?? '—'}</div>
        {hint && <div className="mt-2 text-xs text-slate-400">{hint}</div>}
      </div>
      {Icon && (
        <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', TONE_ICON[tone])}>
          <Icon className="h-5 w-5" strokeWidth={1.75} />
        </span>
      )}
    </Tag>
  );
}

/* ---------------------------------- badges --------------------------------- */

const BADGE = {
  gray: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  blue: 'bg-royal-50 text-royal-700 ring-royal-600/20',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/15',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
};
const DOT = { gray: 'bg-slate-400', blue: 'bg-royal-500', green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-red-500', violet: 'bg-violet-500' };

export function Badge({ tone = 'gray', dot = false, className, children }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset', BADGE[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', DOT[tone])} />}
      {children}
    </span>
  );
}

/** Status → badge tone for every status the API uses. */
export const STATUS_TONE = {
  new: 'blue', contacted: 'violet', quoted: 'amber', won: 'green', lost: 'gray',
  unread: 'blue', read: 'gray', replied: 'green', archived: 'gray',
  reviewed: 'violet', shortlisted: 'green', rejected: 'red',
  open: 'green', closed: 'gray', active: 'green', inactive: 'gray',
};
export const StatusBadge = ({ status }) => (
  <Badge tone={STATUS_TONE[status] || 'gray'} dot>
    {status}
  </Badge>
);

export function Avatar({ name = '?', size = 'md' }) {
  const initials = name.replace(/\[.*?\]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full bg-royal-100 font-semibold text-royal-700', size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs')}>
      {initials}
    </span>
  );
}

/* ---------------------------------- forms ---------------------------------- */

export const inputCls =
  'block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-navy-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-royal-500 focus:ring-4 focus:ring-royal-500/10 disabled:bg-slate-50';

export function Field({ label, hint, htmlFor, required, className, children, aside }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 flex items-center justify-between gap-2 text-[13px] font-medium text-slate-700">
          <span>
            {label}
            {required && <span className="text-red-500"> *</span>}
          </span>
          {aside && <span className="text-xs font-normal text-slate-400">{aside}</span>}
        </label>
      )}
      {children}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
export const Input = ({ className, ...p }) => <input {...p} className={cx(inputCls, className)} />;
export const Textarea = ({ className, ...p }) => <textarea {...p} className={cx(inputCls, 'resize-y', className)} />;
export const Select = ({ className, children, ...p }) => (
  <select {...p} className={cx(inputCls, 'pr-8', className)}>
    {children}
  </select>
);

export function Toggle({ checked, onChange, label, description, disabled }) {
  return (
    <label className={cx('flex items-start justify-between gap-4', disabled ? 'opacity-60' : 'cursor-pointer')}>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-medium text-navy-900">{label}</span>}
          {description && <span className="mt-0.5 block text-xs text-slate-500">{description}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={typeof label === 'string' ? label : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-royal-600' : 'bg-slate-200')}
      >
        <span className={cx('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
      </button>
    </label>
  );
}

export function Segmented({ options, value, onChange, size = 'md' }) {
  return (
    <div className="inline-flex flex-wrap gap-0.5 rounded-lg bg-slate-100 p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx(
            'inline-flex items-center gap-1.5 rounded-md font-medium transition',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]',
            value === o.value ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900',
          )}
        >
          {o.label}
          {o.count !== undefined && <span className={cx('text-[11px]', value === o.value ? 'text-slate-500' : 'text-slate-400')}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search', className }) {
  return (
    <div className={cx('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cx(inputCls, 'h-9 py-0 pl-9')} />
    </div>
  );
}

/* ---------------------------------- tables --------------------------------- */

/**
 * columns: [{ key, header, className, render(row) }]
 */
export function DataTable({ columns, rows, rowKey = (r) => r._id || r.id, onRowClick, loading, empty, selectedKey }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx('whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 first:pl-5 last:pr-5', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading
            ? Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3.5 first:pl-5 last:pr-5">
                      <div className="h-3.5 w-3/4 animate-pulse rounded bg-slate-100" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => {
                const key = rowKey(row);
                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cx('transition-colors', onRowClick && 'cursor-pointer hover:bg-slate-50/80', selectedKey === key && 'bg-royal-50/50')}
                  >
                    {columns.map((c) => (
                      <td key={c.key} className={cx('px-4 py-3 align-middle text-slate-600 first:pl-5 last:pr-5', c.className)}>
                        {c.render ? c.render(row) : row[c.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
        </tbody>
      </table>
      {!loading && rows.length === 0 && empty}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <p className="mt-3 text-sm font-semibold text-navy-900">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ------------------------------ drawer & modal ------------------------------ */

function useEscape(open, onClose) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
}

export function Drawer({ open, onClose, title, description, children, footer, width = 'max-w-xl' }) {
  useEscape(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-navy-950/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div className={cx('relative flex h-full w-full flex-col bg-white shadow-2xl animate-slide-in-right', width)}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-navy-900">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
          </div>
          <IconButton label="Close" icon={X} onClick={onClose} />
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/* ------------------------- toasts & confirmations ------------------------- */

const FeedbackContext = createContext(null);
export const useFeedback = () => useContext(FeedbackContext);

const TOAST_ICON = { success: CheckCircle2, error: XCircle, info: Info };
const TOAST_TONE = { success: 'text-emerald-500', error: 'text-red-500', info: 'text-royal-500' };

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const idRef = useRef(0);

  const notify = useCallback((message, tone) => {
    const id = ++idRef.current;
    const t = tone || (/fail|error|invalid|denied|not /i.test(message) ? 'error' : 'success');
    setToasts((prev) => [...prev, { id, message, tone: t }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3500);
  }, []);

  /** await confirm({ title, text, confirmLabel, danger }) → true / false */
  const confirm = useCallback((opts) => new Promise((resolve) => setConfirmState({ ...opts, resolve })), []);
  const close = (result) => {
    confirmState?.resolve(result);
    setConfirmState(null);
  };
  useEscape(Boolean(confirmState), () => close(false));

  return (
    <FeedbackContext.Provider value={{ notify, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(380px,calc(100vw-2.5rem))] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => {
          const Icon = TOAST_ICON[t.tone];
          return (
            <div key={t.id} className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-900 shadow-lg animate-fade-up">
              <Icon className={cx('mt-0.5 h-4 w-4 shrink-0', TOAST_TONE[t.tone])} />
              <span className="flex-1">{t.message}</span>
            </div>
          );
        })}
      </div>
      {confirmState && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label={confirmState.title}>
          <div className="absolute inset-0 bg-navy-950/40 backdrop-blur-[2px]" onClick={() => close(false)} aria-hidden="true" />
          <div className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-2xl animate-fade-up">
            <div className="flex gap-4">
              <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', confirmState.danger ? 'bg-red-50 text-red-600' : 'bg-royal-50 text-royal-600')}>
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-navy-900">{confirmState.title}</h2>
                {confirmState.text && <p className="mt-1 text-sm text-slate-500">{confirmState.text}</p>}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button variant={confirmState.danger ? 'danger' : 'primary'} onClick={() => close(true)} autoFocus>
                {confirmState.confirmLabel || 'Confirm'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

/** Uploads one image through the CMS endpoint and returns its public URL. */
export async function uploadImage(apiRequest, file) {
  const form = new FormData();
  form.append('file', file);
  const res = await apiRequest('/api/admin/upload', { method: 'POST', body: form, isFormData: true, auth: true });
  return res.url;
}
