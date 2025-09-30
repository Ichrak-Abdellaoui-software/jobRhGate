import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Trash2, Search, UserPlus, RefreshCw, Shield, Building2, User, UserCog } from 'lucide-react';
import admin from './apiAdmin';
import { getAvatarUrl } from '../components/Avatar';

type Row = {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'employer' | 'jobseeker' | 'hr'; // ✅ inclut HR
  avatar?: string;
  avatarUrl?: string;
};

type Style = { chip: string; icon: JSX.Element };

const defaultStyle: Style = {
  chip: 'bg-gray-200 text-gray-700',
  icon: <User className="h-3.5 w-3.5" />,
};

const roleStyle: Record<'admin' | 'employer' | 'jobseeker' | 'hr', Style> = {
  admin: {
    chip: 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white',
    icon: <Shield className="h-3.5 w-3.5" />,
  },
  employer: {
    chip: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
    icon: <Building2 className="h-3.5 w-3.5" />,
  },
  jobseeker: {
    chip: 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white',
    icon: <User className="h-3.5 w-3.5" />,
  },
  hr: {
    chip: 'bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white',
    icon: <UserCog className="h-3.5 w-3.5" />,
  },
};

export default function AdminUsersPage() {
  const [query, setQuery]   = useState('');
  const [role, setRole]     = useState<string>(''); // filtre
  const [rows, setRows]     = useState<Row[]>([]);
  const [loading, setLoad]  = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'secret123',
    role: 'jobseeker' as Row['role'],
  });

  const load = async () => {
    setLoad(true);
    setError(null);
    try {
      const { data } = await admin.users({ q: query, role });
      setRows(Array.isArray(data) ? data : (data?.items ?? []));
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to fetch users';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
      setRows([]);
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-line react-hooks/exhaustive-deps */ }, []);

  const editField = (id: string, key: keyof Row, val: any) => {
    setRows(prev => prev.map(r => (r._id === id ? { ...r, [key]: val } : r)));
  };

  const create = async () => {
    setError(null);
    setCreating(true);
    try {
      await admin.createUser(form);
      setForm({ name: '', email: '', password: 'secret123', role: 'jobseeker' });
      await load();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Create user failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setCreating(false);
    }
  };

  const save = async (u: Row) => {
    setBusyId(u._id);
    setError(null);
    try {
      await admin.updateUser(u._id, { name: u.name, role: u.role });
      await load();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Update failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setBusyId(null);
    }
  };

  const del = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    setBusyId(id);
    setError(null);
    try {
      await admin.deleteUser(id);
      await load();
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Delete failed';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setBusyId(null);
    }
  };

  const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';

  return (
    <div className="grid md:grid-cols-[2fr_1fr] gap-6">
      {/* LIST */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="card">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              className="input pl-9"
              placeholder="Search name or email"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option>
            <option value="admin">admin</option>
            <option value="employer">employer</option>
            <option value="jobseeker">jobseeker</option>
            <option value="hr">hr</option>{/* ✅ filtre HR */}
          </select>

          <button className="px-3 py-2 rounded-lg border hover:bg-gray-50" onClick={load} disabled={loading} title="Refresh">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 p-2 rounded-lg">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="p-2">User</th>
                <th className="p-2">Email</th>
                <th className="p-2">Role</th>
                <th className="p-2 w-36"></th>
              </tr>
            </thead>

            <tbody>
              {/* Skeletons */}
              {loading && Array.from({ length: 6 }).map((_, i) => (
                <tr key={`s-${i}`} className="border-t">
                  <td className="p-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gray-100 animate-pulse" />
                      <div className="h-4 w-40 rounded bg-gray-100 animate-pulse" />
                    </div>
                  </td>
                  <td className="p-2"><div className="h-4 w-56 rounded bg-gray-100 animate-pulse" /></td>
                  <td className="p-2"><div className="h-7 w-28 rounded bg-gray-100 animate-pulse" /></td>
                  <td className="p-2"><div className="h-8 w-28 rounded bg-gray-100 animate-pulse" /></td>
                </tr>
              ))}

              {!loading && rows.map((u, idx) => {
                const avatar = getAvatarUrl(u, apiBase);
                const style = roleStyle[u.role] ?? defaultStyle; // ✅ fallback

                return (
                  <motion.tr
                    key={u._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02 }}
                    className="border-t"
                  >
                    <td className="p-2">
                      <div className="flex items-center gap-3">
                        <img src={avatar} alt="" className="h-9 w-9 rounded-full object-cover border" />
                        <input
                          className="input"
                          value={u.name || ''}
                          onChange={(e) => editField(u._id, 'name', e.target.value)}
                        />
                      </div>
                    </td>
                    <td className="p-2">{u.email}</td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${style.chip}`} title={u.role}>
                          {style.icon}
                          <span className="capitalize">{u.role}</span>
                        </span>
                        <select
                          className="input"
                          value={u.role}
                          onChange={(e) => editField(u._id, 'role', e.target.value)}
                        >
                          <option value="admin">admin</option>
                          <option value="employer">employer</option>
                          <option value="jobseeker">jobseeker</option>
                          <option value="hr">hr</option>{/* ✅ choix HR */}
                        </select>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <button
                          className="px-3 py-1.5 rounded-lg border hover:bg-gray-50"
                          onClick={() => save(u)}
                          disabled={busyId === u._id}
                          title="Save"
                        >
                          <Save className="h-4 w-4 inline -mt-0.5 mr-1" />
                          Save
                        </button>
                        <button
                          className="px-3 py-1.5 rounded-lg border hover:bg-red-50 text-red-600"
                          onClick={() => del(u._id)}
                          disabled={busyId === u._id}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 inline -mt-0.5 mr-1" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}

              {!loading && rows.length === 0 && (
                <tr>
                  <td className="p-6 text-gray-500 text-center" colSpan={4}>
                    No users.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* CREATE */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .05 }} className="card">
        <div className="flex items-center gap-2 mb-3">
          <div className="h-9 w-9 rounded-xl grid place-content-center bg-indigo-100 text-indigo-600">👤</div>
          <h3 className="font-semibold">Create user</h3>
        </div>

        <div className="space-y-2">
          <div className="relative">
            <input
              className="input pl-10"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>

          <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

          <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Row['role'] })}>
            <option value="jobseeker">jobseeker</option>
            <option value="employer">employer</option>
            <option value="admin">admin</option>
            <option value="hr">hr</option>{/* ✅ création HR */}
          </select>

          <button className="btn-primary w-full disabled:opacity-60" onClick={create} disabled={creating}>
            {creating ? 'Creating…' : 'Create'}
          </button>
        </div>

        {/* Légende des rôles */}
        <div className="mt-4 grid grid-cols-4 gap-2 text-xs">
          <span className={`px-2 py-1 rounded-full text-center ${roleStyle.admin.chip}`}>admin</span>
          <span className={`px-2 py-1 rounded-full text-center ${roleStyle.employer.chip}`}>employer</span>
          <span className={`px-2 py-1 rounded-full text-center ${roleStyle.jobseeker.chip}`}>jobseeker</span>
          <span className={`px-2 py-1 rounded-full text-center ${roleStyle.hr.chip}`}>hr</span>
        </div>
      </motion.div>
    </div>
  );
}
