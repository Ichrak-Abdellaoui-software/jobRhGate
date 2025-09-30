import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pencil, Trash2, MapPin, Briefcase, ExternalLink, RefreshCw } from 'lucide-react';
import api from '../api';
import { getAvatarUrl } from '../components/Avatar';

type Salary = { amount?: number; currency?: string; period?: 'ph'|'pa'; negotiable?: boolean };
type Location = { city?: string; country?: string };
type UserLite = { name?: string; email?: string; avatar?: string; avatarUrl?: string };

type Job = {
  _id: string;
  title: string;
  description: string;
  employmentType: string;
  tags?: string[];
  skills?: string[];
  salary?: Salary;
  location?: Location;
  createdAt?: string;
  createdBy?: UserLite;
};


async function tryAdmin<T>(adminReq: () => Promise<T>, publicReq: () => Promise<T>): Promise<T> {
  try {
    return await adminReq();
  } catch (e: any) {
    if (e?.response?.status === 404) {
  
      return await publicReq();
    }
    throw e;
  }
}

const typeColors: Record<string, string> = {
  'Full Time': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Part Time': 'bg-sky-50 text-sky-700 border-sky-200',
  Contract: 'bg-amber-50 text-amber-700 border-amber-200',
  Internship: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  Temporary: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminJobsPage() {
  const [items, setItems] = useState<Job[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await tryAdmin(
        () => api.get('/admin/jobs', { params: { q } }),
        () => api.get('/jobs', { params: { q } })
      );
      const data: any = (res as any).data;
      setItems(Array.isArray(data) ? data : data.items ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setTimeout(load, 350);
    return () => clearTimeout(t);
   
  }, [q]);

  const del = async (id: string) => {
    if (!confirm('Delete this job?')) return;
    setBusyId(id);
    try {
      await tryAdmin(
        () => api.delete(`/admin/jobs/${id}`),
        () => api.delete(`/jobs/${id}`)
      );
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const filteredCount = useMemo(() => items.length, [items]);

  return (
    <div className="space-y-4">
   
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 flex gap-2">
          <input
            className="input flex-1"
            placeholder="Search title, tags, city…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="px-3 py-2 rounded-lg border hover:bg-gray-50" onClick={load} title="Refresh">
            <RefreshCw className="inline-block h-4 w-4" />
          </button>
        </div>
        <div className="text-sm text-gray-500">
          {loading ? 'Loading…' : `${filteredCount} result(s)`}
        </div>
      </div>

   
      <div className="grid md:grid-cols-2 gap-4">
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="border rounded-2xl p-4 bg-white shadow-sm">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-full bg-gray-100 animate-pulse" />
              <div className="flex-1">
                <div className="h-4 w-40 rounded bg-gray-100 animate-pulse mb-2" />
                <div className="h-3 w-56 rounded bg-gray-100 animate-pulse" />
              </div>
            </div>
            <div className="h-3 w-full rounded bg-gray-100 animate-pulse mt-4" />
            <div className="h-3 w-2/3 rounded bg-gray-100 animate-pulse mt-2" />
          </div>
        ))}

        {!loading && items.map((j, i) => {
          const badgeClass = typeColors[j.employmentType] || 'bg-gray-50 text-gray-700 border-gray-200';
          const avatar = getAvatarUrl(j.createdBy || {}, import.meta.env.VITE_API_URL || 'http://localhost:4000');

          return (
            <motion.div
              key={j._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="relative overflow-hidden border rounded-2xl p-4 bg-white shadow-sm"
            >
              <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-200 to-violet-200 opacity-30 blur-2xl" />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <img src={avatar} alt="" className="h-10 w-10 rounded-full object-cover border" />
                  <div>
                    <div className="font-semibold leading-5">{j.title}</div>
                    <div className="text-xs text-gray-500">
                      <Briefcase className="inline-block h-3.5 w-3.5 -mt-0.5 mr-1" />
                      {j.employmentType}
                      {(j.location?.city || j.location?.country) && (
                        <>
                          <span className="mx-1">·</span>
                          <MapPin className="inline-block h-3.5 w-3.5 -mt-0.5 mr-1" />
                          {[j.location?.city, j.location?.country].filter(Boolean).join(', ')}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    className="px-2.5 py-1.5 rounded-lg border hover:bg-gray-50"
                    onClick={() => navigate(`/admin/jobs/${j._id}`)}
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/jobs/${j._id}`}
                    className="px-2.5 py-1.5 rounded-lg border hover:bg-gray-50"
                    title="View public page"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <button
                    className="px-2.5 py-1.5 rounded-lg border hover:bg-red-50 text-red-600"
                    onClick={() => del(j._id)}
                    disabled={busyId === j._id}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2 text-sm text-gray-700 line-clamp-3">{j.description}</div>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className={`px-2 py-0.5 text-xs border rounded-full ${badgeClass}`}>{j.employmentType}</span>
                {j.tags?.slice(0, 5).map((t) => (
                  <span key={t} className="px-2 py-0.5 text-xs rounded-full bg-gray-100">{t}</span>
                ))}
              </div>
            </motion.div>
          );
        })}

        {!loading && items.length === 0 && (
          <div className="col-span-full text-center text-gray-500 border rounded-2xl p-10 bg-white">
            No jobs found.
          </div>
        )}
      </div>
    </div>
  );
}
