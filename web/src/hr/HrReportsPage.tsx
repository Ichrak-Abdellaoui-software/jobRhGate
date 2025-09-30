import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import hrApi from './apiHr';

type Reports = {
  kpis: { totalApps: number; inProgress: number; finalized: number; conversion: number };
  statusPie: { status: string; count: number }[];
  appsPerJob: { jobTitle: string; count: number }[];
  deptSummary: { department: string; offers: number; apps: number; appsPerOffer: number }[];
};

const COLORS = ['#7C3AED', '#6366F1', '#22C55E', '#F59E0B', '#EF4444', '#3B82F6'];

export default function HrReportsPage() {
  const [data, setData] = useState<Reports | null>(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await hrApi.reports();
      setData(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (!data) {
    return (
      <div className="grid gap-4">
        <div className="h-28 rounded-2xl border bg-white animate-pulse" />
        <div className="h-[420px] rounded-2xl border bg-white animate-pulse" />
      </div>
    );
  }

  const { kpis, statusPie, appsPerJob, deptSummary } = data;

  return (
    <div className="space-y-6">

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard title="Total candidatures" value={kpis.totalApps} />
        <KpiCard title="En cours" value={kpis.inProgress} />
        <KpiCard title="Finalisées" value={kpis.finalized} />
        <KpiCard title="Conversion" value={`${kpis.conversion}%`} />
      </div>

      {/* Graphiques */}
      <div className="grid md:grid-cols-2 gap-6">
        <motion.div className="rounded-2xl border bg-white p-4" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
          <h3 className="mb-1 text-lg font-semibold">Répartition des candidatures par statut</h3>
          <p className="mb-4 text-sm text-gray-500">Distribution selon le statut</p>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie dataKey="count" data={statusPie} innerRadius={55} outerRadius={110} isAnimationActive>
                  {statusPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="rounded-2xl border bg-white p-4" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
          <h3 className="mb-1 text-lg font-semibold">Candidatures par offre</h3>
          <p className="mb-4 text-sm text-gray-500">Nombre de candidatures reçues</p>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={appsPerJob}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="jobTitle" interval={0} angle={-35} textAnchor="end" height={60} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>


      <motion.div className="rounded-2xl border bg-white p-4" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
        <h3 className="mb-1 text-lg font-semibold">Analyse par département</h3>
        <p className="mb-4 text-sm text-gray-500">Performance recrutement</p>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-y bg-gray-50 text-gray-600">
                <th className="px-4 py-2 text-left">Département</th>
                <th className="px-4 py-2 text-left">Offres</th>
                <th className="px-4 py-2 text-left">Candidatures</th>
                <th className="px-4 py-2 text-left">Candidatures / offre</th>
              </tr>
            </thead>
            <tbody>
              {deptSummary.map((d) => (
                <tr key={d.department} className="border-t">
                  <td className="px-4 py-2 font-medium">{d.department}</td>
                  <td className="px-4 py-2">{d.offers}</td>
                  <td className="px-4 py-2">{d.apps}</td>
                  <td className="px-4 py-2">{d.appsPerOffer}</td>
                </tr>
              ))}
              {deptSummary.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-gray-500">Aucune donnée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

function KpiCard({ title, value }: { title: string; value: number | string }) {
  return (
    <motion.div
      className="rounded-2xl border bg-white p-4"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="text-sm text-gray-500">{title}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-2 w-1/2 rounded-full bg-indigo-500 animate-[pulse_2s_ease-in-out_infinite]" />
      </div>
    </motion.div>
  );
}
