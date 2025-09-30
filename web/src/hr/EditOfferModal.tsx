
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { hrApi } from './apiHr';

type Props = {
  open: boolean;
  onClose: () => void;
  job: any | null;           
  onSaved: () => void;       
};

export default function EditOfferModal({ open, onClose, job, onSaved }: Props) {
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string|null>(null);
  const [f, setF] = useState<any>(null);

  useEffect(() => {
    setErr(null);
    if (job) {
      setF({
        title: job.title || '',
        employmentType: job.employmentType || 'Full Time',
        description: job.description || '',
        department: job.department || '',
        salary: {
          amount: job.salary?.amount ?? 0,
          currency: job.salary?.currency ?? 'EUR',
          period: job.salary?.period ?? 'year',
          negotiable: !!job.salary?.negotiable,
        },
        location: { city: job.location?.city ?? '', country: job.location?.country ?? '' },
        tags: job.tags ?? [],
        status: job.status ?? 'active',
      });
    }
  }, [job]);

  const submit = async () => {
    if (!job) return;
    setSaving(true); setErr(null);
    try {
      await hrApi.update(job._id, f);
      onSaved();
    } catch (e: any) {
      const m = e?.response?.data?.message || e.message || 'Erreur de mise à jour';
      setErr(Array.isArray(m) ? m.join(', ') : m);
    } finally { setSaving(false); }
  };

  return (
    <AnimatePresence>
      {open && f && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"
          initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
          <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}}
            className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Modifier l’offre</h3>
              <button onClick={onClose} className="text-gray-500">✕</button>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <input className="input" placeholder="Titre" value={f.title}
                     onChange={e=>setF({...f, title:e.target.value})}/>
              <select className="input" value={f.employmentType}
                      onChange={e=>setF({...f, employmentType:e.target.value})}>
                {['Full Time','Part Time','Contract','Internship','Temporary'].map(x=> <option key={x}>{x}</option>)}
              </select>

              <input className="input" placeholder="Département" value={f.department}
                     onChange={e=>setF({...f, department:e.target.value})}/>
              <div className="grid grid-cols-2 gap-2">
                <input className="input" type="number" placeholder="Salaire"
                       value={f.salary.amount}
                       onChange={e=>setF({...f, salary:{...f.salary, amount:Number(e.target.value)||0}})}/>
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

              <input className="input" placeholder="Ville" value={f.location.city}
                     onChange={e=>setF({...f, location:{...f.location, city:e.target.value}})}/>
              <input className="input" placeholder="Pays" value={f.location.country}
                     onChange={e=>setF({...f, location:{...f.location, country:e.target.value}})}/>

              <textarea className="input md:col-span-2" rows={4} placeholder="Description"
                        value={f.description} onChange={e=>setF({...f, description:e.target.value})}/>
              <select className="input md:col-span-2" value={f.status}
                      onChange={e=>setF({...f, status:e.target.value})}>
                <option value="active">Actif</option>
                <option value="draft">Brouillon</option>
                <option value="closed">Fermé</option>
              </select>
            </div>

            {err && <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-600">{err}</div>}

            <div className="mt-4 flex justify-end gap-2">
              <button className="rounded-lg border px-4 py-2" onClick={onClose}>Annuler</button>
              <button className="btn-primary" disabled={saving} onClick={submit}>
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
