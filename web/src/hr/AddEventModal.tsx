import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Users, X, Sparkles } from 'lucide-react';
import { hrApi } from './apiHr';
import type { RHEvent, RHEventType, RHEventStatus } from './types';

const TYPES: { value: RHEventType; label: string; color: string; icon: string }[] = [
  { value: 'meeting',   label: 'Réunion',   color: '#8b5cf6', icon: '👥' },
  { value: 'interview', label: 'Entretien', color: '#3b82f6', icon: '🤝' },
  { value: 'training',  label: 'Formation', color: '#10b981', icon: '📚' },
  { value: 'holiday',   label: 'Congés',    color: '#f59e0b', icon: '🏖️' },
  { value: 'deadline',  label: 'Échéance',  color: '#ef4444', icon: '⏰' },
  { value: 'other',     label: 'Autre',     color: '#6b7280', icon: '📋' },
];

const STATUSES: { value: RHEventStatus; label: string; }[] = [
  { value: 'scheduled', label: 'Planifié' },
  { value: 'completed', label: 'Terminé' },
  { value: 'cancelled', label: 'Annulé' },
];

const toLocal = (d?: string|Date) =>
  d ? new Date(d).toISOString().slice(0,16) : '';

export default function AddEventModal({
  open, onClose, onSaved, initial,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (e: RHEvent) => void;
  initial?: RHEvent | null;                 
}) {
  const [saving, setSaving] = useState(false);
  const [attendee, setAttendee] = useState('');
  const [form, setForm] = useState<RHEvent>({
    title: '', description: '', type: 'meeting', status: 'scheduled',
    start: new Date(), end: new Date(),
    location: '', organizer: '', attendees: [], color: '#8b5cf6',
  });

  useEffect(() => {
    if (open) {
      if (initial?._id) {
        setForm({
          ...initial,
          start: toLocal(initial.start),
          end: toLocal(initial.end),
        } as any);
      } else {
        setForm({
          title: '', description: '', type: 'meeting', status: 'scheduled',
          start: toLocal(new Date()), end: toLocal(new Date()),
          location: '', organizer: '', attendees: [], color: TYPES[0].color,
        } as any);
      }
      setAttendee('');
    }
  }, [open, initial]);

  const set = (k: keyof RHEvent, v: any) => setForm(f => ({ ...f, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        start: new Date(String(form.start)),
        end: new Date(String(form.end)),
      };
      const { data } = initial?._id
        ? await hrApi.events.update(initial._id!, payload)
        : await hrApi.events.create(payload);

      onSaved(data);
      onClose();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Impossible de sauvegarder');
    } finally { setSaving(false); }
  };

  const t = TYPES.find(t => t.value === form.type);

  return !open ? null : (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <motion.div
        className="fixed inset-0 z-50 grid place-items-center p-4"
        initial={{ opacity: 0, scale: .96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      >
        <div className="w-full max-w-2xl overflow-hidden rounded-2xl border bg-gradient-to-br from-white to-slate-50 shadow-xl">
    =
          <div className="flex items-center gap-3 p-4 border-b">
            <div className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1 font-semibold text-lg bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              {initial?._id ? 'Modifier l’événement' : 'Nouvel Événement'}
            </div>
            <Sparkles className="h-4 w-4 text-purple-600" />
            <button onClick={onClose} className="rounded-lg p-2 hover:bg-gray-100">
              <X className="h-4 w-4" />
            </button>
          </div>


          <form onSubmit={onSubmit} className="p-5 grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm">Titre *</label>
              <input className="input" required value={form.title} onChange={e=>set('title', e.target.value)} />
            </div>

            <div className="grid gap-2">
              <label className="text-sm">Type d’événement *</label>
              <select
                className="input"
                value={form.type}
                onChange={e => {
                  const v = e.target.value as RHEventType;
                  const c = TYPES.find(t=>t.value===v)?.color;
                  set('type', v); set('color', c);
                }}
              >
                {TYPES.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm flex items-center gap-2"><Clock className="h-4 w-4" /> Début *</label>
                <input type="datetime-local" className="input" required value={String(form.start)} onChange={e=>set('start', e.target.value)} />
              </div>
              <div>
                <label className="text-sm flex items-center gap-2"><Clock className="h-4 w-4" /> Fin *</label>
                <input type="datetime-local" className="input" required value={String(form.end)} onChange={e=>set('end', e.target.value)} />
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" /> Lieu</label>
              <input className="input" value={form.location || ''} onChange={e=>set('location', e.target.value)} />
            </div>

            <div className="grid gap-2">
              <label className="text-sm">Organisateur *</label>
              <input className="input" required value={form.organizer || ''} onChange={e=>set('organizer', e.target.value)} />
            </div>

            <div className="grid gap-2">
              <label className="text-sm flex items-center gap-2"><Users className="h-4 w-4" /> Participants</label>
              <div className="flex gap-2">
                <input
                  className="input flex-1" placeholder="email@exemple.com"
                  value={attendee} onChange={e=>setAttendee(e.target.value)}
                />
                <button type="button" className="rounded-xl border px-3 py-2 hover:bg-gray-50"
                  onClick={() => attendee && !form.attendees.includes(attendee) && set('attendees', [...form.attendees, attendee])}
                >Ajouter</button>
              </div>
              {form.attendees.length>0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.attendees.map(a=>(
                    <span key={a} className="px-2 py-1 rounded-lg bg-white border text-sm">
                      {a}
                      <button type="button" className="ml-2 text-rose-600" onClick={()=>set('attendees', form.attendees.filter(x=>x!==a))}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <label className="text-sm">Description</label>
              <textarea className="input h-24 resize-none" value={form.description || ''} onChange={e=>set('description', e.target.value)} />
            </div>

            <div className="grid gap-2">
              <label className="text-sm">Statut</label>
              <select className="input" value={form.status} onChange={e=>set('status', e.target.value as RHEventStatus)}>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="rounded-xl border px-4 py-2 hover:bg-gray-50">Annuler</button>
              <button type="submit" disabled={saving}
                className="rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-white shadow hover:shadow-lg">
                {saving ? 'Enregistrement…' : (initial?._id ? 'Enregistrer' : 'Créer l’événement')}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </>
  );
}
