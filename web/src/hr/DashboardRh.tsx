import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../api';

import ProfileRh from './ProfileRh';
import NewOfferModal from './NewOfferModal';
import JobsTable from './JobsTable';

type Kpi = { candidates: number; jobs: number; applications: number; todayJobs: number };

export default function DashboardRh() {
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [loading, setLoading] = useState(true);
  const [openCreate, setOpenCreate] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/hr/metrics');
      setKpi({
        candidates: data?.candidates ?? 0,
        jobs: data?.jobs ?? 0,
        applications: data?.applications ?? 0,
        todayJobs: data?.todayJobs ?? 0,
      });
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const CARDS = useMemo(() => ([
    { key: 'candidates',  label: 'Candidats',      color: 'from-sky-500 to-cyan-500' },
    { key: 'jobs',        label: 'Offres',         color: 'from-indigo-500 to-violet-500' },
    { key: 'applications',label: 'Candidatures',   color: 'from-emerald-500 to-teal-500' },
    { key: 'todayJobs',   label: 'Offres du jour', color: 'from-amber-500 to-orange-500' },
  ] as const), []);

  return (
    <div className="space-y-6">

      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl p-6 text-white"
        style={{ background: 'linear-gradient(135deg,#5b5af7 0%,#7c3aed 100%)' }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-20"
             style={{ backgroundImage:'radial-gradient(white 1px,transparent 1px)', backgroundSize:'14px 14px' }} />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs">
              🚀 RH Dashboard
            </div>
            <h2 className="mt-3 text-2xl font-bold">Bienvenue sur votre espace RH</h2>
            <p className="text-white/80 text-sm">Suivez vos indicateurs et gérez vos offres en un clic.</p>
          </div>
          <button
            onClick={() => setOpenCreate(true)}
            className="rounded-xl bg-white px-4 py-2 font-medium text-indigo-700 shadow hover:shadow-md"
          >
            + Nouvelle offre
          </button>
        </div>
      </motion.div>

 
      <div className="grid gap-4 lg:grid-cols-4">
        <div className="lg:col-span-3 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          {CARDS.map((c, i) => {
            const val = (kpi as any)?.[c.key] ?? 0;
            return (
              <motion.div
                key={c.key}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                className="relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm"
              >
                <div className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${c.color} opacity-30 blur-2xl`} />
                <div className="text-sm text-gray-500">{c.label}</div>
                <div className="mt-1 text-3xl font-semibold">
                  {loading ? <span className="inline-block h-7 w-24 animate-pulse rounded bg-gray-200" /> : val}
                </div>
                <div className={`mt-3 h-1 rounded bg-gradient-to-r ${c.color}`} />
              </motion.div>
            );
          })}
        </div>

   
        <div className="lg:col-span-1">
          <ProfileRh onProfileUpdated={load} />
        </div>
      </div>

    
      <JobsTable />


      <NewOfferModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        onCreated={async () => { setOpenCreate(false); await load(); }}
      />
    </div>
  );
}
