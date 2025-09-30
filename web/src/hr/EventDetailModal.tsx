import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Users, Trash2, X, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import type { RHEvent, RHEventStatus } from './types';

export default function EventDetailModal({
  open, onClose, event, onUpdate, onDelete,
}: {
  open: boolean;
  onClose: () => void;
  event: RHEvent | null;
  onUpdate: (patch: Partial<RHEvent>) => void;
  onDelete: () => void;
}) {
  if (!open || !event) return null;

  const setStatus = (s: RHEventStatus) => onUpdate({ status: s });

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30" onClick={onClose} />
      <motion.div
        className="fixed inset-0 z-50 grid place-items-center p-4"
        initial={{ opacity: 0, scale: .96, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      >
        <div className="w-full max-w-3xl overflow-hidden rounded-2xl border bg-gradient-to-br from-white via-slate-50 to-purple-50 shadow-xl">
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600"><Calendar className="h-5 w-5 text-white" /></div>
              <div className="text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">Détails de l’événement</div>
              <Sparkles className="h-4 w-4 text-purple-600" />
            </div>
            <button onClick={onClose} className="rounded-lg p-2 hover:bg-gray-100"><X className="h-4 w-4" /></button>
          </div>

          <div className="p-5 grid gap-5">
            <div className="text-2xl font-bold">{event.title}</div>

            <div className="flex items-center gap-3 p-3 rounded-lg border bg-white">
              <div className="p-2 rounded-lg" style={{ background: event.color || '#8b5cf6', color: 'white' }}>
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium">{new Date(event.start).toLocaleString()}</div>
                <div className="text-gray-600">→ {new Date(event.end).toLocaleString()}</div>
              </div>
            </div>

            {event.location && (
              <div className="flex items-center gap-3 p-3 rounded-lg border bg-white">
                <div className="p-2 rounded-lg bg-gradient-to-r from-green-600 to-blue-600 text-white"><MapPin className="h-5 w-5" /></div>
                <div>{event.location}</div>
              </div>
            )}

            {event.attendees?.length > 0 && (
              <div className="p-3 rounded-lg border bg-white">
                <div className="font-medium mb-2 flex items-center gap-2"><Users className="h-4 w-4" /> Participants ({event.attendees.length})</div>
                <div className="flex flex-wrap gap-2">
                  {event.attendees.map(a => <span key={a} className="px-2 py-1 rounded-lg bg-slate-50 border text-sm">{a}</span>)}
                </div>
              </div>
            )}

            {event.description && (
              <div className="p-3 rounded-lg border bg-white">
                <div className="font-medium mb-1">Description</div>
                <div className="text-gray-700">{event.description}</div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-3 border-t">
              <button onClick={()=>setStatus('completed')} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 hover:bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" /> Terminer
              </button>
              <button onClick={()=>setStatus('cancelled')} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 hover:bg-rose-50">
                <XCircle className="h-4 w-4 text-rose-600" /> Annuler
              </button>
              <button onClick={onDelete} className="ml-auto inline-flex items-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-rose-600 hover:bg-rose-50">
                <Trash2 className="h-4 w-4" /> Supprimer
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
