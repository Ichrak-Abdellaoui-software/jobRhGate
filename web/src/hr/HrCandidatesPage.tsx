
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import hrApi from './apiHr';

type Candidate = {
  _id: string;
  name: string;
  email?: string;
  jobTitle?: string;
  status?: 'pending' | 'accepted' | 'rejected';
  appliedAt?: string;
  cvUrl?: string;
  skills?: string[];
};

const pill: Record<string, string> = {
  pending:  'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  accepted: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
};


const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';
const toAbs = (u?: string) => (!u ? '' : u.startsWith('http') ? u : `${apiBase}${u}`);

export default function HrCandidatesPage() {
  const [rows, setRows] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);


  const [openId, setOpenId] = useState<string | null>(null);
  const selected = useMemo(() => rows.find(r => r._id === openId) || null, [rows, openId]);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await hrApi.listApps();
      const items = Array.isArray(data?.items) ? data.items : [];
      const mapped: Candidate[] = items.map((a: any) => ({
        _id: String(a._id),
        name: a.applicantName || [a.firstName, a.lastName].filter(Boolean).join(' ') || '—',
        email: a.applicantEmail || '—',
        jobTitle: a.jobTitle || '—',
        status: (a.status as Candidate['status']) || 'pending',
        appliedAt: a.createdAt,
        cvUrl: a.cvUrl, 

        skills: Array.isArray(a.skills) ? a.skills : [],
      }));
      setRows(mapped);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);


  const setStatus = async (id: string, status: 'accepted' | 'rejected', note?: string) => {
    await hrApi.setAppStatus(id, status, note);
    await load();
  };

  return (
    <>
      <div className="rounded-3xl border bg-white shadow-sm">
        <div className="flex items-center justify-between p-4">
          <div>
            <h3 className="text-lg font-semibold">Candidatures</h3>
            <p className="text-sm text-gray-500">Suivi des candidats par offre</p>
          </div>
          <button onClick={load} className="px-3 py-1.5 rounded-lg border hover:bg-gray-50" disabled={loading}>
            Rafraîchir
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-y bg-gray-50 text-gray-600">
                <th className="px-4 py-2 text-left">Candidat</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Compétences</th>
                <th className="px-4 py-2 text-left">Offre</th>
                <th className="px-4 py-2 text-left">Statut</th>
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`s-${i}`} className="border-t">
                    <td className="px-4 py-3"><div className="h-4 w-40 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-56 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-48 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-28 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="h-6 w-20 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-24 bg-gray-100 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="ml-auto h-8 w-40 bg-gray-100 rounded animate-pulse" /></td>
                  </tr>
                ))}

              {!loading &&
                rows.map((c, i) => (
                  <motion.tr
                    key={c._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-t"
                  >
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(c.skills || []).map((s) => (
                          <span key={s} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">{c.jobTitle}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                          pill[c.status ?? 'pending'] || pill.pending
                        }`}
                      >
                        {c.status ?? 'pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {c.appliedAt ? new Date(c.appliedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {c.cvUrl ? (
                          <a
                            href={toAbs(c.cvUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border px-2 py-1 text-xs hover:bg-gray-50"
                          >
                            Voir CV
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                        <button
                          className="rounded-lg bg-indigo-600 px-2 py-1 text-xs text-white hover:bg-indigo-500"
                          onClick={() => setOpenId(c._id)}
                        >
                          Décider
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}

              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                    Aucune candidature.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <DecisionModal
        open={!!openId}
        candidate={selected}
        onClose={() => setOpenId(null)}
        onSubmit={async (status, note) => {
          if (!selected) return;
          await setStatus(selected._id, status, note);
          setOpenId(null);
        }}
      />
    </>
  );
}



function DecisionModal({
  open,
  candidate,
  onClose,
  onSubmit,
}: {
  open: boolean;
  candidate: Candidate | null;
  onClose: () => void;
  onSubmit: (status: 'accepted' | 'rejected', note?: string) => Promise<void> | void;
}) {
  const [choice, setChoice] = useState<'accepted' | 'rejected'>('accepted');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

 
  const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';
  const toAbs = (u?: string) => (!u ? '' : u.startsWith('http') ? u : `${apiBase}${u}`);

  useEffect(() => {
    if (open) {
      setChoice('accepted');
      setNote('');
      setSubmitting(false);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <>
 
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
   
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center p-4"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="w-full max-w-lg rounded-2xl border bg-white p-5 shadow-xl">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-lg font-semibold">Décision de candidature</h4>
                  <p className="text-sm text-gray-500">
                    {candidate?.name} • {candidate?.jobTitle ?? '—'}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="rounded-lg border px-2 py-1 text-sm hover:bg-gray-50"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                {/* Choix */}
                <div className="flex gap-3">
                  <label
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 transition
                      ${choice === 'accepted'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'hover:bg-gray-50'}`}
                  >
                    <input
                      type="radio"
                      className="hidden"
                      checked={choice === 'accepted'}
                      onChange={() => setChoice('accepted')}
                    />
                    ✅ Acceptée
                  </label>

                  <label
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 transition
                      ${choice === 'rejected'
                        ? 'border-rose-300 bg-rose-50 text-rose-700'
                        : 'hover:bg-gray-50'}`}
                  >
                    <input
                      type="radio"
                      className="hidden"
                      checked={choice === 'rejected'}
                      onChange={() => setChoice('rejected')}
                    />
                    ❌ Refusée
                  </label>
                </div>

               
                <div>
                  <label className="mb-1 block text-sm text-gray-600">Note (optionnelle)</label>
                  <textarea
                    className="input h-28"
                    placeholder="Ex. retour d’entretien, points forts/faibles…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

       
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  {candidate?.cvUrl ? (
                    <a
                      href={toAbs(candidate.cvUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border px-3 py-1 hover:bg-gray-50"
                    >
                      📄 Ouvrir le CV
                    </a>
                  ) : (
                    <span className="text-gray-400">Aucun CV</span>
                  )}
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-600">{candidate?.email ?? '—'}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  onClick={onClose}
                  className="rounded-lg border px-3 py-1.5 hover:bg-gray-50"
                  disabled={submitting}
                >
                  Annuler
                </button>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      await onSubmit(choice, note);
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className={`rounded-lg px-3 py-1.5 text-white shadow
                    ${choice === 'accepted'
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-rose-600 hover:bg-rose-500'}`}
                  disabled={submitting}
                >
                  {submitting
                    ? 'Enregistrement…'
                    : choice === 'accepted'
                    ? 'Marquer comme acceptée'
                    : 'Marquer comme refusée'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
