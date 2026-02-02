import React from 'react';
import { ShieldCheck, Users, Search, RefreshCcw, UserCog, UserPlus, Mail, Phone, LockKeyhole } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/admin';
import type { AdminUserSummary, AdminCreateUserRequest, UserRole } from '../../types';
import { USER_ROLES } from '../../types';

interface RoleSelectProps {
  value: UserRole;
  disabled?: boolean;
  onChange: (role: UserRole) => void;
}

const RoleSelect: React.FC<RoleSelectProps> = ({ value, onChange, disabled }) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value as UserRole)}
    disabled={disabled}
    className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-sm text-slate-100 focus:border-orange-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
  >
    {USER_ROLES.map((role) => (
      <option key={role} value={role}>
        {role.replace('-', ' ')}
      </option>
    ))}
  </select>
);

const AdminDashboard: React.FC = () => {
  const { state: authState, refreshSession } = useAuth();
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [users, setUsers] = React.useState<AdminUserSummary[]>([]);
  const [summary, setSummary] = React.useState<Record<UserRole, number>>(() =>
    USER_ROLES.reduce((acc, role) => {
      acc[role] = 0;
      return acc;
    }, {} as Record<UserRole, number>),
  );
  const [total, setTotal] = React.useState(0);
  const [availableRoles, setAvailableRoles] = React.useState<UserRole[]>(() => [...USER_ROLES]);
  const [searchInput, setSearchInput] = React.useState('');
  const [filters, setFilters] = React.useState<{ search?: string; role?: UserRole | 'all' }>({ role: 'all' });
  const [updating, setUpdating] = React.useState<Record<string, boolean>>({});
  const [createForm, setCreateForm] = React.useState<AdminCreateUserRequest>({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
  });
  const [creating, setCreating] = React.useState(false);
  const [createStatus, setCreateStatus] = React.useState<{ tone: 'success' | 'error' | 'info'; message: string } | null>(null);

  const currentUserId = React.useMemo(() => authState.id ?? authState.raw?.id, [authState.id, authState.raw]);

  const loadUsers = React.useCallback(async (options: { search?: string; role?: UserRole | 'all' }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminService.listUsers({
        search: options.search,
        role: options.role,
        limit: 200,
      });
      setUsers(response.users);
      setTotal(response.summary.total);
      setSummary(response.summary.byRole);
      setAvailableRoles(response.availableRoles);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadUsers(filters).catch(() => undefined);
  }, [filters, loadUsers]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput.trim() || undefined }));
  };

  const handleRoleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextRole = event.target.value as UserRole | 'all';
    setFilters((prev) => ({ ...prev, role: nextRole }));
  };

  const handleRoleUpdate = async (userId: string, role: UserRole) => {
    setUpdating((prev) => ({ ...prev, [userId]: true }));
    try {
      await adminService.updateUserRole(userId, role);
      setUsers((prev) =>
        prev.map((user) => (user.id === userId ? { ...user, role } : user)),
      );
      refreshSession().catch(() => undefined);
      // refresh summary counts locally
      setSummary((prev) => {
        const next = { ...prev };
        const original = users.find((user) => user.id === userId)?.role;
        if (original) {
          next[original] = Math.max(0, (next[original] ?? 0) - 1);
        }
        next[role] = (next[role] ?? 0) + 1;
        return next;
      });
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update role');
    } finally {
      setUpdating((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const updateCreateField = (field: 'name' | 'email' | 'phone' | 'password') =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setCreateStatus(null);
      const value = event.target.value;
      setCreateForm((prev) => ({ ...prev, [field]: value }));
    };

  const handleCreateAdmin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = createForm.name.trim();
    const trimmedEmail = createForm.email.trim();
    const trimmedPhone = createForm.phone.trim();
    const password = createForm.password;

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
      setCreateStatus({ tone: 'error', message: 'Fill in name, email, phone, and password to create an admin.' });
      return;
    }

    setCreating(true);
    setCreateStatus({ tone: 'info', message: 'Creating admin account...' });

    try {
      await adminService.createAdmin({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        password,
        role: 'admin',
      });
      setCreateStatus({ tone: 'success', message: 'Admin account ready. Credentials are active immediately.' });
      setCreateForm({ name: '', email: '', phone: '', password: '', role: 'admin' });
      await loadUsers(filters);
      refreshSession().catch(() => undefined);
    } catch (createError) {
      const message = createError instanceof Error ? createError.message : 'Unable to create admin account';
      setCreateStatus({ tone: 'error', message });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-[0_32px_80px_-48px_rgba(15,23,42,0.9)]">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-200">
                <ShieldCheck className="h-4 w-4" /> Admin Command Center
              </span>
              <h1 className="mt-3 text-3xl font-semibold text-white">Mandi Access Control</h1>
              <p className="mt-1 text-sm text-slate-400">
                Manage farmer access, assign specialist roles and keep operations streamlined across the mandi network.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300 md:items-end">
              <span className="font-semibold text-slate-100">Signed in as</span>
              <span className="text-sm text-orange-200">{authState.account ?? authState.email ?? 'Admin'}</span>
              <span className="text-[0.7rem] uppercase tracking-[0.25em] text-slate-500">Role: {authState.role ?? 'admin'}</span>
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-orange-400/20 bg-orange-500/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-orange-200">
              Total accounts
              <Users className="h-5 w-5 text-orange-200" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{total}</p>
          </div>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-emerald-200">
              Active admins
              <UserCog className="h-5 w-5 text-emerald-200" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{summary.admin ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-sky-400/20 bg-sky-500/10 p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-sky-200">
              Pending specialists
              <UserPlus className="h-5 w-5 text-sky-200" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-white">{total - (summary.admin ?? 0)}</p>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)]">
          <div className="rounded-3xl border border-emerald-400/30 bg-slate-900/80 p-6 shadow-[0_24px_64px_-48px_rgba(16,185,129,0.6)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-emerald-200">Create a new admin account</h2>
                <p className="text-xs text-slate-400">
                  Issue secure admin credentials to another operations lead. Passwords are stored hashed and can be updated anytime.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure
              </span>
            </div>

            <form onSubmit={handleCreateAdmin} className="mt-5 space-y-4" autoComplete="on">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Full name
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      value={createForm.name}
                      onChange={updateCreateField('name')}
                      placeholder="Neha Patel"
                      required
                      autoComplete="name"
                      disabled={creating}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </label>
                <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Work email
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={createForm.email}
                      onChange={updateCreateField('email')}
                      placeholder="admin@mandi-mitra.in"
                      required
                      autoComplete="email"
                      disabled={creating}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-10 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Phone number
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <Phone className="h-4 w-4" />
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={createForm.phone}
                      onChange={updateCreateField('phone')}
                      placeholder="+91-98765-43210"
                      required
                      autoComplete="tel"
                      disabled={creating}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-10 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </label>
                <label className="space-y-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Temporary password
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                      <LockKeyhole className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      name="password"
                      value={createForm.password}
                      onChange={updateCreateField('password')}
                      placeholder="Min 8 characters"
                      required
                      autoComplete="new-password"
                      disabled={creating}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-10 py-2.5 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-400 bg-emerald-500/10 px-5 py-2.5 text-sm font-semibold text-emerald-200 transition hover:border-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <UserPlus className="h-4 w-4" />
                  {creating ? 'Creating admin...' : 'Create admin'}
                </button>
                {createStatus && (
                  <div
                    className={`text-xs font-semibold ${
                      createStatus.tone === 'success'
                        ? 'text-emerald-300'
                        : createStatus.tone === 'error'
                          ? 'text-rose-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {createStatus.message}
                  </div>
                )}
              </div>
            </form>
          </div>

          <aside className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">Admin session</h3>
            <p className="mt-2 text-lg font-semibold text-white">{authState.name ?? 'Admin user'}</p>
            <dl className="mt-4 space-y-3 text-sm text-slate-300">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Role</dt>
                <dd className="font-semibold text-emerald-200">{authState.role ?? 'admin'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Account</dt>
                <dd className="font-mono text-xs text-slate-200">{authState.account ?? authState.email ?? '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500">Last login</dt>
                <dd>{authState.lastSignin ? new Date(authState.lastSignin).toLocaleString('en-IN') : 'In session'}</dd>
              </div>
            </dl>
            <p className="mt-6 text-xs text-slate-500">
              Newly created admins can immediately visit <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[0.7rem]">/admin-auth.html</code> to sign in. Share the password securely and advise them to reset it after first login.
            </p>
          </aside>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by farmer ID, name, email or phone"
                className="w-full rounded-full border border-slate-700 bg-slate-950/70 py-2 pl-9 pr-3 text-sm text-slate-100 focus:border-orange-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <select
                value={filters.role ?? 'all'}
                onChange={handleRoleFilterChange}
                className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-orange-400 focus:outline-none"
              >
                <option value="all">All roles</option>
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role.replace('-', ' ')}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full border border-orange-400 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-200 hover:border-orange-300"
              >
                <Search className="h-4 w-4" />
                Apply filters
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/60">
          <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4 text-sm text-slate-400">
            <span>Access directory</span>
            <button
              type="button"
              onClick={() => loadUsers(filters)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1 text-xs text-slate-300 hover:border-orange-400/40"
            >
              <RefreshCcw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {error && (
            <div className="border-b border-red-500/20 bg-red-500/5 px-6 py-3 text-sm text-red-200">{error}</div>
          )}

          <div className="max-h-[520px] overflow-auto">
            <table className="min-w-full divide-y divide-slate-800 text-sm text-slate-200">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3 text-left">Farmer</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Contact</th>
                  <th className="px-6 py-3 text-left">Last login</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {loading ? (
                  <tr>
                    <td className="px-6 py-10 text-center text-sm text-slate-400" colSpan={5}>
                      Loading access directory...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td className="px-6 py-10 text-center text-sm text-slate-400" colSpan={5}>
                      No users match the current filters.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const isSelf = currentUserId === user.id;
                    return (
                      <tr key={user.id} className="hover:bg-slate-900/50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold text-white">{user.name}</div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span>
                              {user.farmerId ?? '—'} · {user.email}
                            </span>
                            {isSelf && (
                              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-emerald-200">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <RoleSelect
                            value={user.role}
                            onChange={(nextRole) => handleRoleUpdate(user.id, nextRole)}
                            disabled={updating[user.id] || isSelf}
                          />
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-300">
                          {user.phone ?? '—'}
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400">
                          {user.lastLogin ? new Date(user.lastLogin).toLocaleString('en-IN') : 'No activity yet'}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                            user.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-200'
                              : 'bg-rose-500/10 text-rose-200'
                          }`}>
                            <span className="h-2 w-2 rounded-full bg-current" />
                            {user.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
