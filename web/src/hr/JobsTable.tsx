
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Pencil, Trash2, Plus } from 'lucide-react';

import { hrApi } from './apiHr';       
import NewOfferModal from './NewOfferModal';
import EditOfferModal from './EditOfferModal';

type Job = {
  _id: string;
  title: string;
  department?: string;
  location?: { city?: string; country?: string };
  employmentType?: string;
  status?: 'active' | 'draft' | 'closed';
  createdAt?: string;
  applications?: number;
};

const statusStyle = {
  active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  draft:  'bg-amber-50   text-amber-700   ring-1 ring-amber-200',
  closed: 'bg-rose-50     text-rose-700    ring-1 ring-rose-200',
} as const;

export default function JobsTable() {
  const [rows, setRows] = useState<Job[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);

  // Modals
  const [openCreate, setOpenCreate] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [current, setCurrent] = useState<Job | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await hrApi.list(q);
      setRows(data?.items ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Actions
  const onEdit = (j: Job) => { setCurrent(j); setEditOpen(true); };

  const onDelete = async (id: string) => {
    if (!confirm('Supprimer cette offre ?')) return;
    await hrApi.remove(id);
    await load();
  };

  return (
    <div className="rounded-3xl border bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Gestion des Offres d'emploi</h3>
          <p className="text-sm text-gray-500">Créez, modifiez et gérez vos offres</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              className="input w-56 pl-9"
              placeholder="Rechercher…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔎</span>
          </div>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setOpenCreate(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-white shadow-md hover:shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Nouvelle Offre
          </motion.button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-y bg-gray-50 text-gray-600">
              <th className="px-4 py-2 text-left">Poste</th>
              <th className="px-4 py-2 text-left">Département</th>
              <th className="px-4 py-2 text-left">Lieu</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Statut</th>
              <th className="px-4 py-2 text-left">Candidatures</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 5 }).map((_, i) => (
              <tr key={`s-${i}`} className="border-t">
                <td className="px-4 py-3"><div className="h-4 w-48 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="h-4 w-24 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="h-4 w-28 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="h-6 w-24 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="h-4 w-10 animate-pulse rounded bg-gray-100" /></td>
                <td className="px-4 py-3"><div className="ml-auto h-8 w-28 animate-pulse rounded bg-gray-100" /></td>
              </tr>
            ))}

            {!loading && rows.map((j, i) => (
              <motion.tr
                key={j._id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className="border-t hover:bg-gray-50/60"
              >
                <td className="px-4 py-3">
                  <div className="font-medium">{j.title}</div>
                  <div className="text-xs text-gray-500">
                    Publié le {j.createdAt ? new Date(j.createdAt).toLocaleDateString() : '—'}
                  </div>
                </td>
                <td className="px-4 py-3">{j.department || '—'}</td>
                <td className="px-4 py-3">
                  {[j.location?.city, j.location?.country].filter(Boolean).join(', ') || '—'}
                </td>
                <td className="px-4 py-3">{j.employmentType || '—'}</td>

                {/* Statut modifiable inline — OPTIMISTIC UPDATE */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        statusStyle[(j.status ?? 'active') as keyof typeof statusStyle]
                      }`}
                    >
                      {j.status === 'draft' ? 'Brouillon' : j.status === 'closed' ? 'Fermé' : 'Actif'}
                    </span>

                    <select
                      className="input h-8 w-28 text-xs"
                      value={j.status ?? 'active'}
                      onChange={async (e) => {
                        const next = e.target.value as 'active' | 'draft' | 'closed';

                        // 1) Optimistic UI
                        setRows(prev =>
                          prev.map(r =>
                            r._id === j._id ? { ...r, status: next } : r
                          )
                        );

                        try {
                          // 2) API update
                          await hrApi.update(j._id, { status: next });
                          // Si tu préfères recharger depuis le serveur :
                          // await load();
                        } catch (err) {
                          // 3) Revert en cas d'échec
                          setRows(prev =>
                            prev.map(r =>
                              r._id === j._id ? { ...r, status: j.status } : r
                            )
                          );
                          console.error(err);
                          alert('Échec de mise à jour du statut');
                        }
                      }}
                    >
                      <option value="active">Actif</option>
                      <option value="draft">Brouillon</option>
                      <option value="closed">Fermé</option>
                    </select>
                  </div>
                </td>

                <td className="px-4 py-3">{j.applications ?? 0}</td>

                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Icon title="Voir"><Eye className="h-4 w-4" /></Icon>
                    <Icon title="Modifier" color="indigo">
                      <Pencil className="h-4 w-4" onClick={() => onEdit(j)} />
                    </Icon>
                    <Icon title="Supprimer" color="rose">
                      <Trash2 className="h-4 w-4" onClick={() => onDelete(j._id)} />
                    </Icon>
                  </div>
                </td>
              </motion.tr>
            ))}

            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  Aucune offre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal création */}
      <NewOfferModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreated={async () => { setOpenCreate(false); await load(); }}
      />

      {/* Modal édition */}
      <EditOfferModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        job={current}
        onSaved={async () => { setEditOpen(false); setCurrent(null); await load(); }}
      />
    </div>
  );
}

function Icon({
  children, title, color = 'gray',
}: {
  children: React.ReactNode;
  title?: string;
  color?: 'gray' | 'indigo' | 'rose';
}) {
  const map = {
    gray: 'hover:bg-gray-100 text-gray-600',
    indigo: 'hover:bg-indigo-50 text-indigo-600',
    rose: 'hover:bg-rose-50 text-rose-600',
  } as const;

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      title={title}
      className={`inline-grid h-9 w-9 place-content-center rounded-lg border ${map[color]}`}
    >
      {children}
    </motion.button>
  );
}
