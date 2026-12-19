import { useEffect, useMemo, useState } from 'react';
import { Briefcase, Download, FileUser, Mail, Pencil, Phone, Plus } from 'lucide-react';
import { apiRequest, downloadAuthenticatedFile } from '../../../services/api.js';
import {
  Avatar,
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
  StatusBadge,
  Textarea,
  Toggle,
  cx,
  formatDate,
  timeAgo,
} from '../ui.jsx';

const APP_STATUSES = ['new', 'reviewed', 'shortlisted', 'rejected'];
const TYPES = ['Full-time', 'Part-time', 'Contract', 'Seasonal'];
const EMPTY_VACANCY = { title: '', department: 'Export Operations', location: 'Addis Ababa', employmentType: 'Full-time', closingDate: '', description: '', requirements: '', status: 'open' };

// The closing day itself still accepts applications (matches the server).
const isPast = (date) => Boolean(date) && date.slice(0, 10) < new Date().toISOString().slice(0, 10);

function ApplicationDrawer({ app, onClose, onSave, notify }) {
  const [notes, setNotes] = useState(app.hrNotes || '');
  const [saving, setSaving] = useState(false);
  const save = async (patch) => {
    setSaving(true);
    try {
      await onSave(app, patch);
    } finally {
      setSaving(false);
    }
  };
  const download = async () => {
    try {
      await downloadAuthenticatedFile(`/api/admin/applications/${app._id}/cv`, app.cvOriginalName);
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  return (
    <Drawer
      open
      onClose={onClose}
      title={app.fullName}
      description={app.vacancyId?.title ? `Applied for ${app.vacancyId.title}` : 'Vacancy removed'}
      footer={
        <>
          <Button variant="secondary" as="a" href={`mailto:${app.email}`} icon={Mail}>Email</Button>
          <Button icon={Download} onClick={download}>Download CV</Button>
        </>
      }
    >
      <div className="space-y-6">
        <div>
          <div className="mb-2 text-[13px] font-medium text-slate-700">Status</div>
          <div className="flex flex-wrap gap-1.5">
            {APP_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                disabled={saving}
                onClick={() => s !== app.status && save({ status: s })}
                className={cx('rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition', s === app.status ? 'border-royal-600 bg-royal-600 text-white' : 'border-slate-200 text-slate-600 hover:border-royal-300')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
          {[
            ['Email', <a key="e" href={`mailto:${app.email}`} className="text-royal-600 hover:underline">{app.email}</a>],
            ['Phone', <span key="p" className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" />{app.phone}</span>],
            ['CV', `${app.cvOriginalName} · ${Math.max(1, Math.round((app.cvSize || 0) / 1024))} KB`],
            ['Received', formatDate(app.createdAt, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-3 gap-3 px-4 py-2.5">
              <dt className="text-slate-500">{k}</dt>
              <dd className="col-span-2 break-words font-medium text-navy-900">{v}</dd>
            </div>
          ))}
        </dl>
        {app.coverNote && (
          <div>
            <div className="mb-1.5 text-[13px] font-medium text-slate-700">Cover note</div>
            <p className="whitespace-pre-wrap rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700">{app.coverNote}</p>
          </div>
        )}
        <Field label="HR notes" hint="Only visible to HR staff." htmlFor="hr-notes">
          <Textarea id="hr-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="mt-2 flex justify-end">
            <Button size="sm" variant="secondary" loading={saving} disabled={notes === (app.hrNotes || '')} onClick={() => save({ hrNotes: notes })}>Save notes</Button>
          </div>
        </Field>
      </div>
    </Drawer>
  );
}

function VacancyForm({ initial, onClose, onSaved, notify }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = {
        title: form.title.trim(),
        department: form.department.trim(),
        location: form.location.trim(),
        employmentType: form.employmentType,
        description: form.description.trim(),
        requirements: form.requirements.split('\n').map((r) => r.trim()).filter(Boolean),
        closingDate: form.closingDate || null,
        status: form.status,
      };
      const res = form._id
        ? await apiRequest(`/api/admin/vacancies/${form._id}`, { method: 'PATCH', body, auth: true })
        : await apiRequest('/api/admin/vacancies', { method: 'POST', body, auth: true });
      notify(form._id ? 'Vacancy updated' : 'Vacancy posted');
      onSaved(res.vacancy);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <Drawer
      open
      onClose={onClose}
      title={form._id ? 'Edit vacancy' : 'Post a vacancy'}
      description="Open vacancies are listed on the Careers page until their closing date."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="vacancy-form" loading={saving}>{form._id ? 'Save changes' : 'Post vacancy'}</Button>
        </>
      }
    >
      <form id="vacancy-form" onSubmit={submit} className="space-y-4">
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <Field label="Job title" required htmlFor="v-title"><Input id="v-title" required value={form.title} onChange={(e) => set({ title: e.target.value })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Department" required htmlFor="v-dept"><Input id="v-dept" required value={form.department} onChange={(e) => set({ department: e.target.value })} /></Field>
          <Field label="Location" required htmlFor="v-loc"><Input id="v-loc" required value={form.location} onChange={(e) => set({ location: e.target.value })} /></Field>
          <Field label="Employment type" htmlFor="v-type">
            <Select id="v-type" value={form.employmentType} onChange={(e) => set({ employmentType: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</Select>
          </Field>
          <Field label="Closing date" htmlFor="v-close"><Input id="v-close" type="date" value={form.closingDate} onChange={(e) => set({ closingDate: e.target.value })} /></Field>
        </div>
        <Field label="Description" required htmlFor="v-desc"><Textarea id="v-desc" required rows={5} value={form.description} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label="Requirements" hint="One per line." htmlFor="v-req"><Textarea id="v-req" rows={4} value={form.requirements} onChange={(e) => set({ requirements: e.target.value })} /></Field>
        <div className="rounded-lg border border-slate-200 p-4">
          <Toggle checked={form.status === 'open'} onChange={(v) => set({ status: v ? 'open' : 'closed' })} label="Accepting applications" description="Closed vacancies are hidden from the Careers page." />
        </div>
      </form>
    </Drawer>
  );
}

export default function Careers({ notify, refreshCounts }) {
  const [tab, setTab] = useState('applications');
  const [apps, setApps] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [openApp, setOpenApp] = useState(null);
  const [editingVacancy, setEditingVacancy] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest('/api/admin/applications', { auth: true }), apiRequest('/api/admin/vacancies', { auth: true })])
      .then(([a, v]) => {
        setApps(a.applications || []);
        setVacancies(v.vacancies || []);
      })
      .catch((e) => notify(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const applicantCount = useMemo(() => {
    const m = {};
    apps.forEach((a) => {
      const id = a.vacancyId?._id || a.vacancyId;
      if (id) m[id] = (m[id] || 0) + 1;
    });
    return m;
  }, [apps]);

  const saveApp = async (app, patch) => {
    try {
      const res = await apiRequest(`/api/admin/applications/${app._id}`, { method: 'PATCH', body: patch, auth: true });
      setApps((prev) => prev.map((a) => (a._id === app._id ? { ...res.application, vacancyId: res.application.vacancyId || a.vacancyId } : a)));
      notify(patch.status ? `Marked as ${patch.status}` : 'Notes saved');
      refreshCounts();
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const toggleVacancy = async (v) => {
    const next = v.status === 'open' ? 'closed' : 'open';
    try {
      const res = await apiRequest(`/api/admin/vacancies/${v._id}`, { method: 'PATCH', body: { status: next }, auth: true });
      setVacancies((prev) => prev.map((x) => (x._id === v._id ? res.vacancy : x)));
      notify(next === 'open' ? 'Vacancy reopened' : 'Vacancy closed');
    } catch (e) {
      notify(e.message, 'error');
    }
  };

  const visibleApps = apps.filter((a) => (status === 'all' || a.status === status) && (!query.trim() || [a.fullName, a.email, a.vacancyId?.title].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase()))));
  const current = apps.find((a) => a._id === openApp);

  const appColumns = [
    { key: 'name', header: 'Applicant', render: (a) => <div className="flex items-center gap-3"><Avatar name={a.fullName} size="sm" /><div className="min-w-0"><div className="truncate font-semibold text-navy-900">{a.fullName}</div><div className="truncate text-xs text-slate-400">{a.email}</div></div></div> },
    { key: 'vacancy', header: 'Position', render: (a) => a.vacancyId?.title || <span className="text-slate-400">Vacancy removed</span> },
    { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    { key: 'date', header: 'Received', className: 'text-right', render: (a) => <span className="whitespace-nowrap text-xs text-slate-500">{timeAgo(a.createdAt)}</span> },
  ];
  const vacancyColumns = [
    { key: 'title', header: 'Vacancy', render: (v) => <div><div className="font-semibold text-navy-900">{v.title}</div><div className="text-xs text-slate-400">{v.department} · {v.location}</div></div> },
    { key: 'type', header: 'Type', render: (v) => v.employmentType },
    { key: 'apps', header: 'Applicants', render: (v) => <span className="tabular-nums font-medium text-navy-900">{applicantCount[v._id] || 0}</span> },
    { key: 'closing', header: 'Closes', render: (v) => <span className="whitespace-nowrap">{formatDate(v.closingDate)}{isPast(v.closingDate) && <span className="ml-1.5 text-xs font-semibold text-red-600">Expired</span>}</span> },
    { key: 'status', header: 'Open', render: (v) => <div onClick={(e) => e.stopPropagation()}><Toggle checked={v.status === 'open'} onChange={() => toggleVacancy(v)} /></div> },
    {
      key: 'edit',
      header: '',
      className: 'text-right',
      render: (v) => <IconButton label="Edit vacancy" icon={Pencil} onClick={(e) => { e.stopPropagation(); setEditingVacancy({ ...EMPTY_VACANCY, ...v, closingDate: v.closingDate ? v.closingDate.slice(0, 10) : '', requirements: (v.requirements || []).join('\n') }); }} />,
    },
  ];
  const openVacancy = (v) => setEditingVacancy({ ...EMPTY_VACANCY, ...v, closingDate: v.closingDate ? v.closingDate.slice(0, 10) : '', requirements: (v.requirements || []).join('\n') });

  return (
    <div>
      <PageHeader
        title="Careers"
        description="Vacancies on the Careers page and the applications they receive."
        actions={<Button icon={Plus} onClick={() => setEditingVacancy({ ...EMPTY_VACANCY })}>Post vacancy</Button>}
      />
      <div className="mb-4">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'applications', label: 'Applications', count: apps.length },
            { value: 'vacancies', label: 'Vacancies', count: vacancies.length },
          ]}
        />
      </div>
      <Card>
        {tab === 'applications' ? (
          <>
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
              <Segmented size="sm" value={status} onChange={setStatus} options={['all', ...APP_STATUSES].map((s) => ({ value: s, label: s === 'all' ? 'All' : s[0].toUpperCase() + s.slice(1), count: s === 'all' ? apps.length : apps.filter((a) => a.status === s).length }))} />
              <SearchInput value={query} onChange={setQuery} placeholder="Search applicants" className="lg:w-72" />
            </div>
            <DataTable columns={appColumns} rows={visibleApps} loading={loading} onRowClick={(a) => setOpenApp(a._id)} selectedKey={openApp} empty={<EmptyState icon={FileUser} title="No applications" text="Applications submitted on the Careers page appear here." />} />
          </>
        ) : (
          <DataTable columns={vacancyColumns} rows={vacancies} loading={loading} onRowClick={openVacancy} empty={<EmptyState icon={Briefcase} title="No vacancies yet" action={<Button icon={Plus} onClick={() => setEditingVacancy({ ...EMPTY_VACANCY })}>Post a vacancy</Button>} />} />
        )}
      </Card>
      {current && <ApplicationDrawer key={current._id + current.updatedAt} app={current} notify={notify} onClose={() => setOpenApp(null)} onSave={saveApp} />}
      {editingVacancy && (
        <VacancyForm
          key={editingVacancy._id || 'new'}
          initial={editingVacancy}
          notify={notify}
          onClose={() => setEditingVacancy(null)}
          onSaved={(v) => {
            setVacancies((prev) => (prev.some((x) => x._id === v._id) ? prev.map((x) => (x._id === v._id ? v : x)) : [v, ...prev]));
            setEditingVacancy(null);
            refreshCounts();
          }}
        />
      )}
    </div>
  );
}
