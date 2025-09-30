
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import api from '../api';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: () => void; // rappel pour recharger la liste
};

export default function NewOfferModal({ open, onClose, onCreated }: Props) {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string|null>(null);
  const [f, setF] = useState({
    title: '',
    employmentType: 'Full Time',
    description: '',
    department: '',
    salary: { amount: 0, currency: 'EUR', period: 'year', negotiable: false },
    location: { city: '', country: '' },
    tags: [] as string[],
    status: 'active',
  });

  const submit = async () => {
    setErr(null);
    setSaving(true);
    try {
      // adapte au DTO backend (CreateHrJobDto)
      const payload = {
        title: f.title,
        employmentType: f.employmentType,
        description: f.description,
        department: f.department || undefined,
        salary: {
          amount: Number(f.salary.amount) || 0,
          currency: f.salary.currency as any, // 'EUR' | 'USD' | 'GBP' | 'TND'
          period: f.salary.period as any,     // 'hour' | 'day' | 'week' | 'month' | 'year'
          negotiable: !!f.salary.negotiable,
        },
        location: { city: f.location.city || undefined, country: f.location.country || undefined },
        tags: f.tags.filter(Boolean),
        status: f.status as any, // 'active' | 'draft' | 'closed'
      };

      await api.post('/hr/jobs', payload); // <-- IMPORTANT: route RH
      await onCreated();
    } catch (e: any) {
      const m = e?.response?.data?.message || e.message || 'Erreur lors de la création';
      setErr(Array.isArray(m) ? m.join(', ') : m);
    } finally { setSaving(false); }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
          <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}}
            className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-lg">Nouvelle offre</h3>
              <button onClick={onClose} className="text-gray-500">✕</button>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              <input className="input" placeholder="Titre"
                value={f.title} onChange={e=>setF({...f,title:e.target.value})}/>
              <select className="input" value={f.employmentType}
                onChange={e=>setF({...f,employmentType:e.target.value})}>
                {['Full Time','Part Time','Contract','Internship','Temporary'].map(x=><option key={x}>{x}</option>)}
              </select>

              <input className="input" placeholder="Département"
                value={f.department} onChange={e=>setF({...f,department:e.target.value})}/>
              <div className="grid grid-cols-2 gap-2">
                <input className="input" type="number" placeholder="Salaire"
                  value={f.salary.amount} onChange={e=>setF({...f, salary:{...f.salary, amount:Number(e.target.value)||0}})}/>
                <select className="input" value={f.salary.currency}
                  onChange={e=>setF({...f, salary:{...f.salary, currency:e.target.value}})}>
                  {['EUR','USD','GBP','TND'].map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select className="input" value={f.salary.period}
                  onChange={e=>setF({...f, salary:{...f.salary, period:e.target.value}})}>
                  {['hour','day','week','month','year'].map(p=><option key={p}>{p}</option>)}
                </select>
                <label className="flex items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" checked={f.salary.negotiable}
                    onChange={e=>setF({...f, salary:{...f.salary, negotiable:e.target.checked}})} />
                  Négociable
                </label>
              </div>

              <input className="input" placeholder="Ville"
                value={f.location.city} onChange={e=>setF({...f, location:{...f.location, city:e.target.value}})}/>
              <input className="input" placeholder="Pays"
                value={f.location.country} onChange={e=>setF({...f, location:{...f.location, country:e.target.value}})}/>

              <textarea className="input md:col-span-2" rows={4} placeholder="Description"
                value={f.description} onChange={e=>setF({...f, description:e.target.value})}/>
            </div>

            {err && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-600">{err}</div>}

            <div className="mt-4 flex justify-end gap-2">
              <button className="px-4 py-2 rounded-lg border" onClick={onClose}>Annuler</button>
              <button className="btn-primary" disabled={saving} onClick={submit}>
                {saving ? 'Publication…' : 'Publier'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
