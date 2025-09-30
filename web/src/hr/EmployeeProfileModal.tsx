import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CalendarDays, Trash2, Upload } from 'lucide-react';
import { hrApi } from './apiHr';
import type { Employee } from './types';

const toYMD = (s?: string) => {
  if (!s) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/); // 29.09.2025 
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  const d = new Date(s);
  return isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
};
const clean = (v: any) => (v === '' || v == null ? undefined : v);

const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';
const toAbs = (u?: string) => (!u ? '' : u.startsWith('http') ? u : `${apiBase}${u}`);


export default function EmployeeProfileModal({
  open,
  employee,
  onClose,
  onSaved,
  onDeleted,
}: {
  open: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSaved?: (updated?: Employee) => void | Promise<void>;
  onDeleted?: (id: string) => void | Promise<void>;
}) {
  const blank: Employee = useMemo(
    () => ({
      _id: undefined,
      name: '',
      email: '',
      department: '',
      designation: '',
      salary: undefined,
      startDate: '',
      phone: '',
      notes: '',
      contractType: 'CDI',
      status: 'active',
      imageUrl: undefined,
    }),
    []
  );

  const [form, setForm] = useState<Employee>(blank);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (open && employee) {
      setForm({
        ...blank,
        ...employee,
        startDate: toYMD(employee.startDate) || '',
      });
      setAvatarFile(null);
    } else if (!open) {
      setForm(blank);
      setAvatarFile(null);
    }

  }, [open, employee]);

  const set = <K extends keyof Employee>(k: K, v: Employee[K]) =>
    setForm((f) => ({ ...f, [k]: v }));


  const buildJsonPayload = () => ({
    name: clean(form.name?.trim()),
    department: clean(form.department?.trim()),
    designation: clean(form.designation?.trim()),
    salary: form.salary !== '' && form.salary != null ? Number(form.salary as any) : undefined,
    contractType: clean(form.contractType),
    startDate: toYMD(form.startDate),
    phone: clean(form.phone?.trim()),
    notes: clean(form.notes?.trim()),
    status: clean(form.status),
  });

  const buildFormData = () => {
    const fd = new FormData();
    const p = buildJsonPayload();
    Object.entries(p).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    if (avatarFile) fd.append('avatar', avatarFile);
    return fd;
  };


  const save = async () => {
    if (!form._id) return;
    setSaving(true);
    try {
      let data;
      if (avatarFile) {
        const fd = buildFormData();
        ({ data } = await hrApi.employees.updateMultipart(form._id, fd));
      } else {
        const payload = buildJsonPayload();
        ({ data } = await hrApi.employees.update(form._id, payload));
      }
      await onSaved?.(data);
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Échec de l’enregistrement';
      alert(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!form._id) return;
    if (!confirm('Supprimer cet employé ?')) return;
    setDeleting(true);
    try {
      await hrApi.employees.remove(form._id);
      await onDeleted?.(form._id);
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Suppression impossible';
      alert(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setDeleting(false);
    }
  };

  const disabled = saving || deleting;


  return (
    <AnimatePresence>
      {open && (
        <>
      
          <motion.div
            className="fixed inset-0 z-40 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
        
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center px-4 py-6"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="w-full max-w-4xl overflow-hidden rounded-2xl border bg-white shadow-xl">
           
              <div
                className="relative h-20 w-full"
                style={{ background: 'linear-gradient(135deg, rgba(99,102,241,1) 0%, rgba(124,58,237,1) 100%)' }}
              >
                <button
                  onClick={onClose}
                  className="absolute right-3 top-3 rounded-xl bg-white/20 p-2 text-white hover:bg-white/30"
                  title="Fermer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 left-4 text-white">
                  <div className="text-sm opacity-90">{form.email || '—'}</div>
                  <div className="text-xl font-semibold">{form.name || 'Profil employé'}</div>
                </div>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
           
                  <Field label="Photo de profil" full>
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          avatarFile
                            ? URL.createObjectURL(avatarFile)
                            : toAbs(form.imageUrl) || '/avatar-placeholder.png'
                        }
                        alt=""
                        className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white shadow"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-gray-50">
                        <Upload className="h-4 w-4" />
                        Importer
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                          disabled={disabled}
                        />
                      </label>
                      {avatarFile && (
                        <span className="text-xs text-gray-500">{avatarFile.name}</span>
                      )}
                    </div>
                  </Field>

                  <Field label="Nom complet">
                    <input
                      className="input"
                      value={form.name || ''}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="ex: Jean Dupont"
                      disabled={disabled}
                    />
                  </Field>

                  <Field label="Email">
                    <input
                      className="input bg-gray-50"
                      value={form.email || ''}
                      readOnly
                      placeholder="email@exemple.com"
                    />
                  </Field>

                  <Field label="Département">
                    <input
                      className="input"
                      value={form.department || ''}
                      onChange={(e) => set('department', e.target.value)}
                      placeholder="ex: IT, Design, RH…"
                      disabled={disabled}
                    />
                  </Field>

                  <Field label="Poste">
                    <input
                      className="input"
                      value={form.designation || ''}
                      onChange={(e) => set('designation', e.target.value)}
                      placeholder="ex: Développeur Full Stack"
                      disabled={disabled}
                    />
                  </Field>

                  <Field label="Type de contrat">
                    <select
                      className="input"
                      value={form.contractType || 'CDI'}
                      onChange={(e) => set('contractType', e.target.value as Employee['contractType'])}
                      disabled={disabled}
                    >
                      <option value="CDI">CDI</option>
                      <option value="CDD">CDD</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Stage">Stage</option>
                      <option value="Temps partiel">Temps partiel</option>
                    </select>
                  </Field>

                  <Field label="Date d'embauche">
                    <div className="relative">
                      <input
                        type="date"
                        className="input pr-10"
                        value={form.startDate || ''}
                        onChange={(e) => set('startDate', e.target.value)}
                        disabled={disabled}
                      />
                      <CalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </Field>

                  <Field label="Salaire (€)">
                    <input
                      className="input"
                      type="number"
                      value={form.salary ?? ''}
                      onChange={(e) => set('salary', e.target.value as unknown as number)}
                      placeholder="ex: 45000"
                      disabled={disabled}
                    />
                  </Field>

                  <Field label="Téléphone">
                    <input
                      className="input"
                      value={form.phone || ''}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="Numéro"
                      disabled={disabled}
                    />
                  </Field>

                  <Field label="Notes" full>
                    <textarea
                      className="input h-28"
                      value={form.notes || ''}
                      onChange={(e) => set('notes', e.target.value)}
                      placeholder="Observations, période d’essai, mission freelance…"
                      disabled={disabled}
                    />
                  </Field>
                </div>

                {/* Footer */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={remove}
                    disabled={disabled || !form._id}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Supprimer
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={onClose}
                      disabled={disabled}
                      className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={save}
                      disabled={disabled || !form._id}
                      className="rounded-xl bg-indigo-600 px-4 py-2 font-medium text-white shadow hover:bg-indigo-500"
                    >
                      {saving ? 'Enregistrement…' : 'Enregistrer'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}


function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean; }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="mb-1 block text-sm text-gray-600">{label}</label>
      {children}
    </div>
  );
}
