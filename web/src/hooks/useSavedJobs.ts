import { useEffect, useState } from 'react';
import api from '../api';

export default function useSavedJobs() {
  const [ids, setIds] = useState<string[]>([]);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const load = async () => {
    if (!token) { setIds([]); return; }
    try {
      const { data } = await api.get('/jobs/saved/ids');
      setIds(data.ids || []);
    } catch { /* ignore */ }
  };

  const toggle = async (jobId: string) => {
    if (!token) return;
    const { data } = await api.post(`/jobs/${jobId}/save`);
    setIds(prev => data.saved ? [...prev, jobId] : prev.filter(id => id !== jobId));
  };

  useEffect(() => { load(); }, [token]);

  return { savedIds: ids, toggleSave: toggle, reloadSaved: load };
}
