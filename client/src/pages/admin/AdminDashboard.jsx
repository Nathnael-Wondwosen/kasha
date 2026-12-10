import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Sprout,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSite } from '../../context/SiteContext.jsx';
import { apiRequest, downloadAuthenticatedFile } from '../../services/api.js';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['super_admin', 'content_editor', 'sales', 'hr'] },
  { id: 'quotes', label: 'Quote Requests', icon: FileText, roles: ['super_admin', 'sales'] },
  { id: 'content', label: 'Content & Products', icon: Package, roles: ['super_admin', 'content_editor'] },
  { id: 'careers', label: 'Careers & CVs', icon: Briefcase, roles: ['super_admin', 'hr'] },
  { id: 'messages', label: 'Messages', icon: Inbox, roles: ['super_admin', 'sales', 'content_editor'] },
  { id: 'users', label: 'Users & Roles', icon: Users, roles: ['super_admin'] },
  { id: 'settings', label: 'Settings & Logs', icon: Settings, roles: ['super_admin', 'content_editor'] },
];

export default function AdminDashboard() {
  const { user, loading, logout } = useAuth();
  const { refreshBootstrap } = useSite();
  const [activeTab, setActiveTab] = useState('overview');

  // Data states
  const [overview, setOverview] = useState(null);
  const [quotes, setQuotes] = useState([]);
  const [products, setProducts] = useState([]);
  const [vacancies, setVacancies] = useState([]);
  const [applications, setApplications] = useState([]);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  const [toast, setToast] = useState('');

  // Quick add product form
  const [newProduct, setNewProduct] = useState({
    name: '',
    slug: '',
    category: 'fruits',
    shortDescription: '',
    origin: '',
    packaging: '4 kg cartons',
    minOrder: '5 MT',
    featured: true,
  });

  // Quick add vacancy form
  const [newVacancy, setNewVacancy] = useState({
    title: '',
    department: 'Export Operations',
    location: 'Addis Ababa',
    employmentType: 'Full-time',
    description: '',
  });

  // Quick add user form
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'sales' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    if (!user) return;
    apiRequest('/api/admin/overview', { auth: true }).then(setOverview).catch(() => {});
  }, [user, activeTab]);

  useEffect(() => {
    if (!user) return;
    if (activeTab === 'quotes') {
      apiRequest('/api/admin/quotes', { auth: true }).then((r) => setQuotes(r.quotes || [])).catch(() => {});
    } else if (activeTab === 'content') {
      apiRequest('/api/admin/products', { auth: true }).then((r) => setProducts(r.items || [])).catch(() => {});
    } else if (activeTab === 'careers') {
      apiRequest('/api/admin/vacancies', { auth: true }).then((r) => setVacancies(r.vacancies || [])).catch(() => {});
      apiRequest('/api/admin/applications', { auth: true }).then((r) => setApplications(r.applications || [])).catch(() => {});
    } else if (activeTab === 'messages') {
      apiRequest('/api/admin/messages', { auth: true }).then((r) => setMessages(r.messages || [])).catch(() => {});
    } else if (activeTab === 'users') {
      apiRequest('/api/admin/users', { auth: true }).then((r) => setUsers(r.users || [])).catch(() => {});
    } else if (activeTab === 'settings') {
      apiRequest('/api/admin/settings', { auth: true }).then((r) => setSettings(r.settings)).catch(() => {});
      apiRequest('/api/admin/activity', { auth: true }).then((r) => setLogs(r.logs || [])).catch(() => {});
    }
  }, [user, activeTab]);

  if (loading) return <div className="p-10 text-center text-sm text-slate-500">Loading dashboard...</div>;
  if (!user) return <Navigate to="/admin/login" replace />;

  const visibleTabs = TABS.filter((t) => user.role === 'super_admin' || t.roles.includes(user.role));

  const updateQuote = async (id, patch) => {
    const res = await apiRequest(`/api/admin/quotes/${id}`, { method: 'PATCH', body: patch, auth: true });
    setQuotes((prev) => prev.map((q) => (q._id === id ? res.quote : q)));
    notify('Quote updated');
  };

  const createProduct = async (e) => {
    e.preventDefault();
    const slug = newProduct.slug || newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const res = await apiRequest('/api/admin/products', {
      method: 'POST',
      body: { ...newProduct, slug },
      auth: true,
    });
    setProducts((prev) => [res.item, ...prev]);
    setNewProduct({ name: '', slug: '', category: 'fruits', shortDescription: '', origin: '', packaging: '4 kg cartons', minOrder: '5 MT', featured: true });
    refreshBootstrap();
    notify('Product added');
  };

  const deleteProduct = async (id) => {
    await apiRequest(`/api/admin/products/${id}`, { method: 'DELETE', auth: true });
    setProducts((prev) => prev.filter((p) => p._id !== id));
    refreshBootstrap();
    notify('Product removed');
  };

  const createVacancy = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/api/admin/vacancies', { method: 'POST', body: newVacancy, auth: true });
    setVacancies((prev) => [res.vacancy, ...prev]);
    setNewVacancy({ title: '', department: 'Export Operations', location: 'Addis Ababa', employmentType: 'Full-time', description: '' });
    notify('Vacancy posted');
  };

  const toggleVacancy = async (vac) => {
    const next = vac.status === 'open' ? 'closed' : 'open';
    const res = await apiRequest(`/api/admin/vacancies/${vac._id}`, { method: 'PATCH', body: { status: next }, auth: true });
    setVacancies((prev) => prev.map((v) => (v._id === vac._id ? res.vacancy : v)));
    notify(`Vacancy ${next}`);
  };

  const updateApplicationStatus = async (id, status) => {
    const res = await apiRequest(`/api/admin/applications/${id}`, { method: 'PATCH', body: { status }, auth: true });
    setApplications((prev) => prev.map((a) => (a._id === id ? res.application : a)));
    notify('Application updated');
  };

  const downloadCv = async (application) => {
    try {
      await downloadAuthenticatedFile(`/api/admin/applications/${application._id}/cv`, application.cvOriginalName);
    } catch (err) {
      notify(err.message);
    }
  };

  const createUser = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/api/admin/users', { method: 'POST', body: newUser, auth: true });
    setUsers((prev) => [res.user, ...prev]);
    setNewUser({ name: '', email: '', password: '', role: 'sales' });
    notify('Staff user created');
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/api/admin/settings', { method: 'PUT', body: settings, auth: true });
    setSettings(res.settings);
    refreshBootstrap();
    notify('Site settings saved & published');
  };

  return (
    <div className="flex min-h-screen bg-slate-50/70">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col bg-navy-900 p-5 text-white md:flex">
        <div className="flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-royal-700 text-cyan-400">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold">Kasha Admin</div>
            <div className="text-[11px] uppercase tracking-wider text-cyan-400">{user.role.replace('_', ' ')}</div>
          </div>
        </div>

        <nav className="mt-8 flex-1 space-y-1.5">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active ? 'bg-royal-700 text-white' : 'text-slate-300/75 hover:bg-royal-600 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-navy-800 pt-4 space-y-2">
          <Link to="/" className="block rounded-xl px-3 py-2 text-xs font-semibold text-slate-300/80 hover:bg-royal-600">
            ← Public Website
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-400 hover:bg-royal-600"
          >
            <LogOut className="h-4 w-4" />
            Sign Out ({user.name})
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10">
        {toast && (
          <div className="fixed right-6 top-6 z-50 rounded-full bg-royal-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg">
            {toast}
          </div>
        )}

        {/* Mobile Tab Selector */}
        <div className="mb-6 flex flex-wrap gap-2 md:hidden">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                activeTab === tab.id ? 'bg-royal-600 text-white' : 'bg-white text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-navy-900">Dashboard Overview</h1>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <div className="text-xs font-bold uppercase text-slate-500">New Quote Requests</div>
                <div className="mt-2 text-3xl font-extrabold text-royal-600">{overview?.counts?.newQuotes ?? 0}</div>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <div className="text-xs font-bold uppercase text-slate-500">Open Vacancies</div>
                <div className="mt-2 text-3xl font-extrabold text-royal-600">{overview?.counts?.openVacancies ?? 0}</div>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <div className="text-xs font-bold uppercase text-slate-500">New CV Applications</div>
                <div className="mt-2 text-3xl font-extrabold text-royal-600">{overview?.counts?.recentApplications ?? 0}</div>
              </div>
              <div className="rounded-2xl bg-white p-5 shadow-card">
                <div className="text-xs font-bold uppercase text-slate-500">Unread Messages</div>
                <div className="mt-2 text-3xl font-extrabold text-navy-900">{overview?.counts?.unreadMessages ?? 0}</div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-navy-900">Latest Quote Requests</h2>
              <div className="mt-4 divide-y divide-slate-100 text-sm">
                {(overview?.latestQuotes || []).map((q) => (
                  <div key={q._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-royal-700">{q.referenceCode}</span>{' '}
                      <span className="font-semibold text-navy-900">{q.company}</span> — {q.productName} ({q.quantity} {q.unit})
                    </div>
                    <span className="rounded-full bg-royal-50 px-3 py-1 text-xs font-bold uppercase text-royal-600">
                      {q.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* QUOTES */}
        {activeTab === 'quotes' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-navy-900">Quote Requests (RFQ)</h1>
            <div className="space-y-4">
              {quotes.map((q) => (
                <div key={q._id} className="rounded-2xl bg-white p-5 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono font-bold text-royal-700">{q.referenceCode}</div>
                      <div className="text-lg font-bold text-navy-900">
                        {q.productName} — {q.quantity} {q.unit} ({q.incoterm})
                      </div>
                      <div className="text-sm text-slate-600">
                        {q.buyerName} • {q.company} • {q.email} • Dest: {q.destination}
                      </div>
                    </div>
                    <select
                      value={q.status}
                      onChange={(e) => updateQuote(q._id, { status: e.target.value })}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold uppercase"
                    >
                      {['new', 'contacted', 'quoted', 'won', 'lost'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <input
                      defaultValue={q.internalNotes || ''}
                      placeholder="Add internal sales notes..."
                      onBlur={(e) => updateQuote(q._id, { internalNotes: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTENT & PRODUCTS */}
        {activeTab === 'content' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-navy-900">Export Catalogue & Content</h1>
            <form onSubmit={createProduct} className="grid gap-3 rounded-3xl bg-white p-6 shadow-card sm:grid-cols-3">
              <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="fruits">Fruits</option>
                <option value="vegetables">Vegetables</option>
                <option value="coffee_pulses">Coffee & Pulses</option>
                <option value="herbs_spices">Herbs & Spices</option>
              </select>
              <input required placeholder="Origin (e.g. Sidama)" value={newProduct.origin} onChange={(e) => setNewProduct({ ...newProduct, origin: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Packaging" value={newProduct.packaging} onChange={(e) => setNewProduct({ ...newProduct, packaging: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Minimum Order" value={newProduct.minOrder} onChange={(e) => setNewProduct({ ...newProduct, minOrder: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Short Description" value={newProduct.shortDescription} onChange={(e) => setNewProduct({ ...newProduct, shortDescription: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button type="submit" className="btn-primary sm:col-span-3 sm:w-fit">+ Add Product</button>
            </form>

            <div className="grid gap-4 md:grid-cols-2">
              {products.map((p) => (
                <div key={p._id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-card">
                  <div>
                    <div className="font-bold text-navy-900">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.category} • {p.origin}</div>
                  </div>
                  <button type="button" onClick={() => deleteProduct(p._id)} className="text-xs font-bold text-red-600 hover:underline">
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CAREERS */}
        {activeTab === 'careers' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-navy-900">Vacancies & CV Applications</h1>
            <form onSubmit={createVacancy} className="grid gap-3 rounded-3xl bg-white p-6 shadow-card sm:grid-cols-2">
              <input required placeholder="Job Title" value={newVacancy.title} onChange={(e) => setNewVacancy({ ...newVacancy, title: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Department" value={newVacancy.department} onChange={(e) => setNewVacancy({ ...newVacancy, department: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Location" value={newVacancy.location} onChange={(e) => setNewVacancy({ ...newVacancy, location: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Description" value={newVacancy.description} onChange={(e) => setNewVacancy({ ...newVacancy, description: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button type="submit" className="btn-primary sm:col-span-2 sm:w-fit">+ Post Vacancy</button>
            </form>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-navy-900">Vacancies</h2>
              {vacancies.map((v) => (
                <div key={v._id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-card">
                  <div>
                    <div className="font-bold text-navy-900">{v.title}</div>
                    <div className="text-xs text-slate-500">{v.department} • {v.location}</div>
                  </div>
                  <button type="button" onClick={() => toggleVacancy(v)} className="btn-outline px-4 py-1.5 text-xs">
                    {v.status === 'open' ? 'Close Vacancy' : 'Reopen'}
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-bold text-navy-900">Applicant CVs</h2>
              {applications.map((a) => (
                <div key={a._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-card">
                  <div>
                    <div className="font-bold text-navy-900">{a.fullName}</div>
                    <div className="text-xs text-slate-500">
                      {a.email} • {a.phone} • Role: {a.vacancyId?.title || 'Vacancy'}
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadCv(a)}
                      className="mt-1 inline-block text-xs font-bold text-royal-600 underline"
                    >
                      Download CV ({a.cvOriginalName})
                    </button>
                  </div>
                  <select
                    value={a.status}
                    onChange={(e) => updateApplicationStatus(a._id, e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold uppercase"
                  >
                    {['new', 'reviewed', 'shortlisted', 'rejected'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <h1 className="text-2xl font-extrabold text-navy-900">Contact Inbox</h1>
            {messages.map((m) => (
              <div key={m._id} className="rounded-2xl bg-white p-5 shadow-card">
                <div className="flex justify-between">
                  <div className="font-bold text-navy-900">{m.subject}</div>
                  <span className="text-xs font-bold uppercase text-royal-700">{m.status}</span>
                </div>
                <div className="text-xs text-slate-500">{m.name} ({m.email})</div>
                <p className="mt-2 text-sm text-slate-700">{m.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-navy-900">Staff Users & Roles</h1>
            <form onSubmit={createUser} className="grid gap-3 rounded-3xl bg-white p-6 shadow-card sm:grid-cols-4">
              <input required placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="sales">Sales</option>
                <option value="content_editor">Content Editor</option>
                <option value="hr">HR</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <button type="submit" className="btn-primary sm:col-span-4 sm:w-fit">+ Create Staff Account</button>
            </form>

            <div className="space-y-3">
              {users.map((u) => (
                <div key={u._id || u.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-card">
                  <div>
                    <div className="font-bold text-navy-900">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </div>
                  <span className="rounded-full bg-royal-50 px-3 py-1 text-xs font-bold uppercase text-royal-600">{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS & ACTIVITY LOG */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-extrabold text-navy-900">Site Settings & Activity Log</h1>
            {settings && (
              <form onSubmit={saveSettings} className="grid gap-4 rounded-3xl bg-white p-6 shadow-card sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Company Name</label>
                  <input value={settings.companyName || ''} onChange={(e) => setSettings({ ...settings, companyName: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Tagline</label>
                  <input value={settings.tagline || ''} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Contact Email</label>
                  <input value={settings.contacts?.email || ''} onChange={(e) => setSettings({ ...settings, contacts: { ...settings.contacts, email: e.target.value } })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Contact Phone</label>
                  <input value={settings.contacts?.phone || ''} onChange={(e) => setSettings({ ...settings, contacts: { ...settings.contacts, phone: e.target.value } })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="btn-primary">Save & Publish Settings</button>
                </div>
              </form>
            )}

            <div className="rounded-3xl bg-white p-6 shadow-card">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <Activity className="h-4 w-4 text-royal-600" />
                Recent Activity Log
              </div>
              <div className="mt-4 divide-y divide-slate-100 text-xs">
                {logs.map((l) => (
                  <div key={l._id} className="flex justify-between py-2.5">
                    <span><strong className="text-navy-900">{l.actorName}</strong> — {l.summary}</span>
                    <span className="text-slate-400">{new Date(l.createdAt).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
