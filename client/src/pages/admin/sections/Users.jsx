import { useEffect, useState } from 'react';
import { KeyRound, Plus, Users as UsersIcon } from 'lucide-react';
import { apiRequest } from '../../../services/api.js';
import { Avatar, Badge, Button, Card, DataTable, Drawer, EmptyState, Field, Input, PageHeader, SearchInput, Select, Toggle, cx, timeAgo, useFeedback } from '../ui.jsx';

export const ROLES = [
  { value: 'super_admin', label: 'Super admin', access: 'Everything, including users, roles and the activity log.' },
  { value: 'content_editor', label: 'Content editor', access: 'News, products, appearance, site settings and messages.' },
  { value: 'sales', label: 'Sales', access: 'Quote requests and messages.' },
  { value: 'hr', label: 'HR', access: 'Vacancies and job applications.' },
];
const roleLabel = (r) => ROLES.find((x) => x.value === r)?.label || r;

function tempPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint32Array(12));
  return `${Array.from(bytes, (b) => chars[b % chars.length]).join('')}#7`;
}

function NewUserDrawer({ onClose, onCreated, notify }) {
  const [form, setForm] = useState({ name: '', email: '', password: tempPassword(), role: 'sales' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (p) => setForm((f) => ({ ...f, ...p }));
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await apiRequest('/api/admin/users', { method: 'POST', body: { ...form, email: form.email.trim().toLowerCase() }, auth: true });
      notify('Staff user created');
      onCreated({ ...res.user, _id: res.user.id, createdAt: new Date().toISOString() });
    } catch (err) {
      setError(/duplicate|E11000/i.test(err.message) ? 'A user with this email already exists.' : err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Drawer
      open
      onClose={onClose}
      title="Add staff user"
      description="Share the temporary password privately; the user should change it after signing in."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="user-form" loading={saving}>Create user</Button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} className="space-y-5">
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Field label="Full name" required htmlFor="u-name"><Input id="u-name" required value={form.name} onChange={(e) => set({ name: e.target.value })} /></Field>
        <Field label="Work email" required htmlFor="u-email"><Input id="u-email" type="email" required value={form.email} onChange={(e) => set({ email: e.target.value })} /></Field>
        <Field label="Temporary password" required htmlFor="u-pass">
          <div className="flex gap-2">
            <Input id="u-pass" required minLength={8} value={form.password} onChange={(e) => set({ password: e.target.value })} className="font-mono" />
            <Button variant="secondary" icon={KeyRound} onClick={() => set({ password: tempPassword() })}>New</Button>
          </div>
        </Field>
        <Field label="Role">
          <div className="space-y-2">
            {ROLES.map((r) => (
              <label key={r.value} className={cx('flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition', form.role === r.value ? 'border-royal-500 bg-royal-50/50 ring-1 ring-royal-500' : 'border-slate-200 hover:border-slate-300')}>
                <input type="radio" name="role" value={r.value} checked={form.role === r.value} onChange={() => set({ role: r.value })} className="mt-0.5 text-royal-600" />
                <span>
                  <span className="block text-sm font-medium text-navy-900">{r.label}</span>
                  <span className="block text-xs text-slate-500">{r.access}</span>
                </span>
              </label>
            ))}
          </div>
        </Field>
      </form>
    </Drawer>
  );
}

export default function Users({ user, notify }) {
  const { confirm } = useFeedback();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const me = String(user.id || user._id);

  useEffect(() => {
    apiRequest('/api/admin/users', { auth: true })
      .then((r) => setUsers(r.users || []))
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const patch = async (u, body, message) => {
    try {
      const res = await apiRequest(`/api/admin/users/${u._id}`, { method: 'PATCH', body, auth: true });
      setUsers((prev) => prev.map((x) => (x._id === u._id ? res.user : x)));
      notify(message);
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const changeRole = async (u, role) => {
    if (role === 'super_admin') {
      const ok = await confirm({ title: `Make ${u.name} a super admin?`, text: 'Super admins can manage every user and see the full activity log.', confirmLabel: 'Grant access' });
      if (!ok) return;
    }
    patch(u, { role }, `Role changed to ${roleLabel(role)}`);
  };

  const toggleActive = async (u, active) => {
    if (!active) {
      const ok = await confirm({ title: `Deactivate ${u.name}?`, text: 'They will no longer be able to sign in. You can reactivate them at any time.', confirmLabel: 'Deactivate', danger: true });
      if (!ok) return;
    }
    patch(u, { active }, active ? 'User reactivated' : 'User deactivated');
  };

  const visible = users.filter((u) => !query.trim() || [u.name, u.email, u.role].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase())));

  const columns = [
    {
      key: 'user',
      header: 'User',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.name} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 truncate font-semibold text-navy-900">
              {u.name.replace(/\s*\[.*?\]/g, '')}
              {String(u._id) === me && <Badge tone="blue">You</Badge>}
            </div>
            <div className="truncate text-xs text-slate-400">{u.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <Select value={u.role} disabled={String(u._id) === me} onChange={(e) => changeRole(u, e.target.value)} className="!h-8 !w-40 !py-0 text-[13px]" aria-label={`Role for ${u.name}`}>
          {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </Select>
      ),
    },
    { key: 'status', header: 'Status', render: (u) => <Badge tone={u.active ? 'green' : 'gray'} dot>{u.active ? 'Active' : 'Deactivated'}</Badge> },
    { key: 'login', header: 'Last sign-in', render: (u) => <span className="whitespace-nowrap text-xs text-slate-500">{u.lastLoginAt ? timeAgo(u.lastLoginAt) : 'Never'}</span> },
    { key: 'active', header: 'Access', className: 'text-right', render: (u) => <div className="flex justify-end"><Toggle checked={u.active} disabled={String(u._id) === me} onChange={(v) => toggleActive(u, v)} /></div> },
  ];

  return (
    <div>
      <PageHeader title="Users & roles" description="Staff accounts and what each one can access." actions={<Button icon={Plus} onClick={() => setAdding(true)}>Add user</Button>} />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ROLES.map((r) => (
          <Card key={r.value} padded>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-navy-900">{r.label}</span>
              <span className="text-xs tabular-nums text-slate-400">{users.filter((u) => u.role === r.value).length}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{r.access}</p>
          </Card>
        ))}
      </div>
      <Card>
        <div className="flex justify-end border-b border-slate-100 p-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Search users" className="w-full sm:w-72" />
        </div>
        <DataTable columns={columns} rows={visible} loading={loading} empty={<EmptyState icon={UsersIcon} title="No users found" />} />
      </Card>
      {adding && (
        <NewUserDrawer
          notify={notify}
          onClose={() => setAdding(false)}
          onCreated={(u) => {
            setUsers((prev) => [u, ...prev]);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
