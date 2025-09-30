import { useEffect, useState } from 'react';
import api from '../api';
import Avatar, { getAvatarUrl } from './Avatar';

export default function Comments({ jobId }: { jobId: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await api.get(`/jobs/${jobId}/comments`);
    setItems(data);
  };

  useEffect(() => { load(); }, [jobId]);

  const submit = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      await api.post(`/jobs/${jobId}/comments`, { text });
      setText('');
      await load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    await api.delete(`/jobs/comments/${id}`);
    await load();
  };

  return (
    <div className="card mt-6">
      <h3 className="font-semibold mb-3">Comments</h3>
      <div className="flex gap-2 mb-3">
        <input className="input flex-1" placeholder="Write a comment…" value={text} onChange={e=>setText(e.target.value)} />
        <button className="btn-primary" onClick={submit} disabled={busy}>Post</button>
      </div>

      <div className="space-y-3">
        {items.map(c => (
          <div key={c._id} className="flex gap-3">
            <img src={getAvatarUrl(c.author)} className="w-9 h-9 rounded-full object-cover" />
            <div className="flex-1">
              <div className="text-sm font-medium">{c.author?.name || c.author?.email}</div>
              <div className="text-sm">{c.text}</div>
              <button onClick={()=>remove(c._id)} className="text-xs text-red-500 mt-1">Delete</button>
            </div>
          </div>
        ))}
        {!items.length && <div className="text-sm text-gray-500">No comments yet.</div>}
      </div>
    </div>
  );
}
