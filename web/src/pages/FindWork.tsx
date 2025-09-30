import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api';
import JobCard from '../components/JobCard';

export default function FindWork() {
  const qs = new URLSearchParams(useLocation().search);
  const [q, setQ] = useState(qs.get('q') || '');
  const [city, setCity] = useState(qs.get('city') || '');
  const [country, setCountry] = useState(qs.get('country') || '');
  const [items, setItems] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const load = async () => {
    setLoading(true);
    const [list, rec, saved] = await Promise.all([
      api.get('/jobs', { params: { q, city, country } }),
      api.get('/jobs/recent', { params: { limit: 9 } }),
      api.get('/jobs/saved/ids').catch(() => ({ data: { ids: [] } })),
    ]);
    setItems(list.data.items);
    setRecent(rec.data.items ?? rec.data);
    setSavedIds(new Set(saved.data.ids || []));
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const onToggleSave = (id: string, willBeSaved: boolean) => {
    const s = new Set(savedIds);
    if (willBeSaved) s.add(id); else s.delete(id);
    setSavedIds(s);
  };

  const anyFilter = useMemo(() => q || city || country, [q, city, country]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Search bar like the screenshot (q + location) */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch">
        <input className="input flex-1" placeholder="Job Title or Keywords" value={q} onChange={e=>setQ(e.target.value)} />
        <input className="input md:w-72" placeholder="City" value={city} onChange={e=>setCity(e.target.value)} />
        <input className="input md:w-56" placeholder="Country" value={country} onChange={e=>setCountry(e.target.value)} />
        <button className="btn-primary md:w-40" onClick={load}>Search</button>
      </div>

      {/* Results */}
      {loading ? <div>Loading...</div> : (
        <>
          {anyFilter && (
            <>
              <h2 className="text-xl font-semibold mb-2">Results</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {items.map(j => (
                  <JobCard key={j._id} job={j} savedIds={savedIds} onToggleSave={onToggleSave} />
                ))}
              </div>
              <div className="border-t my-8" />
            </>
          )}

          <h2 className="text-xl font-semibold mb-2">Recent Jobs</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {recent.map((j:any) => (
              <JobCard key={`r-${j._id}`} job={j} savedIds={savedIds} onToggleSave={onToggleSave} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
