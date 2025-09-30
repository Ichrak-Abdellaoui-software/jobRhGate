import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import admin from '../apiAdmin';
import CountUp from '../components/CountUp';
import {
  ResponsiveContainer, AreaChart, Area, Tooltip, XAxis, YAxis,
  CartesianGrid, BarChart, Bar
} from 'recharts';

type Metrics = { users: number; jobs: number; applications: number; todayJobs: number };
type Point   = { date: string; count: number };

export default function AdminDashboard() {
  const [m, setM] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [jobsDaily, setJobsDaily] = useState<Point[]>([]);
  const [appsDaily, setAppsDaily] = useState<Point[]>([]);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        setLoading(true);
        const [mm, jd, ad] = await Promise.all([
          admin.metrics(),
          admin.chartsJobsDaily(90),
          admin.chartsAppsDaily(90),
        ]);
        if (!alive) return;
        setM(mm.data);
        setJobsDaily(jd.data || []);
        setAppsDaily(ad.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
    const id = setInterval(load, 15000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  // agrégation mensuelle simple pour le BarChart
  const monthly = useMemo(() => {
    const map: Record<string, { month: string; jobs: number; apps: number }> = {};
    const label = (k: string) => ({'-01':'Jan','-02':'Feb','-03':'Mar','-04':'Apr','-05':'May','-06':'Jun','-07':'Jul','-08':'Aug','-09':'Sep','-10':'Oct','-11':'Nov','-12':'Dec'}[k.slice(4)] || k);
    for (const p of jobsDaily) {
      const k = p.date.slice(0,7); map[k] ??= { month: label(k), jobs: 0, apps: 0 }; map[k].jobs += p.count;
    }
    for (const p of appsDaily) {
      const k = p.date.slice(0,7); map[k] ??= { month: label(k), jobs: 0, apps: 0 }; map[k].apps += p.count;
    }
    return Object.entries(map).sort(([a],[b])=>a.localeCompare(b)).slice(-9).map(([,v])=>v);
  }, [jobsDaily, appsDaily]);

  const convSeries = useMemo(() =>
    monthly.map(m => ({ month: m.month, rate: m.jobs ? Math.round((m.apps/m.jobs)*1000)/10 : 0 }))
  , [monthly]);

  return (
    <div className="space-y-6">
      {/* KPI cards (comme ton code) */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'users', label: 'Users', icon: '👤' },
          { key: 'jobs', label: 'Jobs', icon: '💼' },
          { key: 'applications', label: 'Applications', icon: '📝' },
          { key: 'todayJobs', label: 'Jobs Today', icon: '⚡️' },
        ].map((c,i)=>(
          <motion.div key={c.key} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:0.06*i}}
            className="relative overflow-hidden rounded-2xl border bg-white shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">{c.label}</div>
              <span className="text-lg">{c.icon}</span>
            </div>
            <div className="mt-1 text-3xl font-semibold">
              {loading ? <span className="inline-block h-7 w-24 animate-pulse rounded bg-gray-200" /> :
                <CountUp value={(m as any)?.[c.key] ?? 0} />}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Jobs vs Applications (barres) */}
        <div className="rounded-2xl border bg-white shadow-sm p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="font-semibold">Revenue Forecast</div>
              <div className="text-sm text-gray-500">Overview of Jobs & Applications</div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-indigo-500" /> Jobs</span>
              <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-rose-500" /> Applications</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="jobs" fill="#6366f1" radius={[6,6,0,0]} />
                <Bar dataKey="apps" fill="#ef4444" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conversion Rate (%) */}
        <div className="rounded-2xl border bg-white shadow-sm p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold">Annual Profit</div>
            <div className="text-sm text-gray-500">Conversion Rate</div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={convSeries}>
                <defs>
                  <linearGradient id="cr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v)=>`${v}%`} />
                <Tooltip formatter={(v)=>[`${v}%`, 'Rate']} />
                <Area type="monotone" dataKey="rate" stroke="#8b5cf6" fill="url(#cr)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-sm text-gray-500">
            Current rate: <span className="font-semibold">
              {convSeries.length ? `${convSeries[convSeries.length-1].rate}%` : '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
