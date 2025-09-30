import { useEffect, useState } from 'react';
import api from '../api';
import JobCard from '../components/JobCard';

export default function MyJobs() {
  const [items, setItems] = useState<any[]>([]);
  const load = async () => {
    const res = await api.get('/jobs/mine');
    setItems(res.data);
  };
  useEffect(()=>{ load(); }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center gap-4 mb-6">
        <h1 className="text-3xl font-bold">My Job Posts</h1>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {items.map(j => <JobCard key={j._id} job={j} />)}
      </div>
    </div>
  )
}
