
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, UploadCloud } from 'lucide-react';
import { hrApi } from './apiHr';

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
};

export default function NewEmployeeModal({ open, onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [salary, setSalary] = useState<number | ''>('');
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [manager, setManager] = useState('');
  const [status, setStatus] = useState<'active' | 'onleave'>('active');

  const [avatar, setAvatar] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);


  useEffect(() => {
    if (!open) return;
    setName(''); setEmail(''); setPhone('');
    setDepartment(''); setDesignation(''); setSalary('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setManager(''); setStatus('active');
    setAvatar(null); setPreview(null);
    setSubmitting(false);
  }, [open]);

  const pickFile = () => fileRef.current?.click();
  const onFile = (f?: File) => {
    if (!f) return;
    setAvatar(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
  };

  const submit = async () => {
    if (!name || !email) return;
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', name);
      fd.append('email', email);
      if (phone) fd.append('phone', phone);
      if (department) fd.append('department', department);
      if (designation) fd.append('designation', designation);
      if (salary !== '') fd.append('salary', String(salary));
      if (startDate) fd.append('startDate', startDate);
      if (manager) fd.append('manager', manager);
      fd.append('status', status); 
      if (avatar) fd.append('avatar', avatar);

      await hrApi.employees.create(fd);
      onCreated?.();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center p-4"
            initial={{ opacity: 0, scale: .96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: .96, y: 10 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="w-full max-w-3xl rounded-2xl border bg-white p-5 shadow-xl">
              <div className="mb-4 flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="text-lg font-semibold">Ajouter un nouvel employé</h3>
                  <p className="text-sm text-gray-500">Renseigne les informations clés puis valide.</p>
                </div>
                <button onClick={onClose} className="rounded-lg border px-2 py-1 hover:bg-gray-50">
                  <X className="h-4 w-4" />
                </button>
              </div>

       
              <div className="mb-5 grid place-items-center">
                <div className="relative">
                  <img
                    src={preview || '/avatar-placeholder.png'}
                    className="h-24 w-24 rounded-full object-cover border"
                    alt=""
                  />
                  <button
                    className="mt-3 inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm hover:bg-gray-50"
                    onClick={pickFile}
                    type="button"
                  >
                    <UploadCloud className="h-4 w-4" />
                    Télécharger une photo
                  </button>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onFile(e.target.files?.[0] || undefined)}
                />
              </div>

              {/* Form */}
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Nom complet *</span>
                  <input className="input w-full" value={name} onChange={e => setName(e.target.value)} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Email *</span>
                  <input className="input w-full" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Téléphone</span>
                  <input className="input w-full" value={phone} onChange={e => setPhone(e.target.value)} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Poste</span>
                  <input className="input w-full" value={designation} onChange={e => setDesignation(e.target.value)} />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Département</span>
                  <input className="input w-full" value={department} onChange={e => setDepartment(e.target.value)} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Salaire (€)</span>
                  <input className="input w-full" type="number" value={salary} onChange={e => setSalary(e.target.value === '' ? '' : Number(e.target.value))} />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm text-gray-600">Date d’embauche</span>
                  <input className="input w-full" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </label>
             

                <label className="block md:col-span-2">
                  <span className="mb-1 block text-sm text-gray-600">Manager</span>
                  <input className="input w-full" value={manager} onChange={e => setManager(e.target.value)} />
                </label>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2">
                <button className="rounded-lg border px-3 py-1.5 hover:bg-gray-50" onClick={onClose} disabled={submitting}>
                  Annuler
                </button>
                <motion.button
                  whileTap={{ scale: .98 }}
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-white hover:bg-indigo-500"
                  onClick={submit}
                  disabled={submitting || !name || !email}
                >
                  {submitting ? 'Ajout…' : 'Créer'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
