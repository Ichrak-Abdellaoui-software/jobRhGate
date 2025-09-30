import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, RefreshCw, Mail, Phone, UserCircle2, Plus } from 'lucide-react';
import { hrApi } from './apiHr';
import EmployeeProfileModal from './EmployeeProfileModal';
import NewEmployeeModal from './NewEmployeeModal';
import type { Employee } from './types';

const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';
const toAbs = (u?: string) => (!u ? '' : u.startsWith('http') ? u : `${apiBase}${u}`);

export default function EmployeesTable() {
  const [rows, setRows] = useState<Employee[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<Employee | null>(null);
  const [openCreate, setOpenCreate] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await hrApi.employees.list(q);
      setRows(Array.isArray(data?.items) ? data.items : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const filtered = useMemo(() => rows, [rows]);

  const flash = (id: string) => {
    setHighlightId(id);
    setTimeout(() => setHighlightId((prev) => (prev === id ? null : prev)), 900);
  };

  return (
    <div className="rounded-3xl border bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Gestion des employés</h3>
          <p className="text-sm text-gray-500">Ajoute, mets à jour et suis ton équipe.</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              className="input w-64 pl-9"
              placeholder="Rechercher par nom, poste, email…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔎</span>
          </div>

          <button
            className="px-3 py-2 rounded-lg border hover:bg-gray-50"
            title="Actualiser"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-white shadow-md hover:shadow-lg"
            onClick={() => setOpenCreate(true)}
          >
            <Plus className="h-4 w-4" />
            Nouvel employé
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading &&
          Array.from({ length: 6 }).map((_, i) => (
            <div key={`s-${i}`} className="rounded-2xl border p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gray-100 animate-pulse" />
                <div className="h-4 w-40 rounded bg-gray-100 animate-pulse" />
              </div>
              <div className="mt-4 grid gap-2">
                <div className="h-4 w-24 rounded bg-gray-100 animate-pulse" />
                <div className="h-4 w-32 rounded bg-gray-100 animate-pulse" />
                <div className="h-4 w-28 rounded bg-gray-100 animate-pulse" />
              </div>
            </div>
          ))}

        {!loading &&
          filtered.map((e, i) => (
            <motion.div
              key={e._id || i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              className={
                'group relative overflow-hidden rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md ' +
                (highlightId === e._id ? 'ring-2 ring-emerald-300' : '')
              }
            >
              {/* halo */}
              <div className="pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 opacity-15 blur-2xl" />
              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {e.imageUrl ? (
                      <img
                        src={toAbs(e.imageUrl)}
                        alt=""
                        className="h-12 w-12 rounded-full object-cover ring-2 ring-white shadow"
                      />
                    ) : (
                      <div className="grid h-12 w-12 place-content-center rounded-full bg-gray-100 text-gray-400 ring-2 ring-white">
                        <UserCircle2 className="h-7 w-7" />
                      </div>
                    )}
                    <div>
                      <div className="text-base font-semibold">{e.name || '—'}</div>
                      <div className="text-sm text-gray-500">{e.designation || '—'}</div>
                    </div>
                  </div>

                  {/* Statut */}
                  <span className={`rounded-full px-2 py-0.5 text-xs ring-1
                    ${e.status === 'leave'
                      ? 'bg-amber-50 text-amber-700 ring-amber-200'
                      : 'bg-emerald-50 text-emerald-700 ring-emerald-200'}`}>
                    {e.status === 'leave' ? 'En congé' : 'Actif'}
                  </span>
                </div>

                {/* Infos */}
                <div className="mt-3 grid gap-2 text-sm">
                  <div className="text-gray-600">
                    <span className="text-gray-400">Département:</span> {e.department || '—'}
                  </div>
                  <div className="text-gray-600">
                    <span className="text-gray-400">Contrat:</span>{' '}
                    <span className={highlightId === e._id ? 'animate-pulse font-medium text-emerald-700' : ''}>
                      {e.contractType || '—'}
                    </span>
                  </div>
                  <div className="text-gray-600">
                    <span className="text-gray-400">Salaire:</span>{' '}
                    {e.salary != null ? `${Number(e.salary).toLocaleString()} €` : '—'}
                  </div>
                  <div className="text-gray-600">
                    <span className="text-gray-400">Embauche:</span>{' '}
                    {e.startDate ? new Date(e.startDate).toLocaleDateString() : '—'}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-3 flex items-center justify-between text-sm">
                  <div className="flex flex-wrap items-center gap-3 text-gray-600">
                    {e.email && (
                      <a
                        className="inline-flex items-center gap-1 hover:text-indigo-600"
                        href={`mailto:${e.email}`}
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        <Mail className="h-4 w-4" />
                        {e.email}
                      </a>
                    )}
                    {e.phone && (
                      <a
                        className="inline-flex items-center gap-1 hover:text-indigo-600"
                        href={`tel:${e.phone}`}
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        <Phone className="h-4 w-4" />
                        {e.phone}
                      </a>
                    )}
                  </div>

                  <button
                    onClick={() => setOpen(e)}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-indigo-700 hover:bg-indigo-50"
                  >
                    <Edit3 className="h-4 w-4" />
                    Profil
                  </button>
                </div>
              </div>
            </motion.div>
          ))}

        {!loading && filtered.length === 0 && (
          <div className="col-span-full px-4 py-14 text-center text-gray-500">
            Aucun employé.
          </div>
        )}
      </div>

      {/* Modals */}
      <EmployeeProfileModal
        open={!!open}
        employee={open}
        onClose={() => setOpen(null)}
        onSaved={async (updated) => {
          if (updated && updated._id) {
            setRows((prev) =>
              prev.map((r) => {
                if (r._id !== updated._id) return r;
                if (r.contractType !== updated.contractType) flash(updated._id!);
                return { ...r, ...updated };
              })
            );
          } else {
            await load();
          }
          setOpen(null);
        }}
        onDeleted={async (id) => {
          setRows((prev) => prev.filter((r) => r._id !== id));
          setOpen(null);
        }}
      />

      <NewEmployeeModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreated={async () => { setOpenCreate(false); await load(); }}
      />
    </div>
  );
}
