import { useEffect, useMemo, useState } from 'react';
import {
  addDays, addMonths, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday,
  parseISO, startOfMonth, startOfWeek, subMonths
} from 'date-fns';
// ⚠️ corrige l'import de la locale :
import { fr } from 'date-fns/locale/fr';

import Badge from '../components/ui/badge';
import Button from '../components/ui/button';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, MapPin, Plus, Sparkles } from 'lucide-react';

import AddEventModal from './AddEventModal';
import EventDetailModal from './EventDetailModal';
import { hrApi } from './apiHr';
import type { RHEvent } from './types';

const COLORS: Record<string,string> = {
  meeting:'#8b5cf6', interview:'#3b82f6', training:'#10b981', holiday:'#f59e0b', deadline:'#ef4444', other:'#6b7280'
};

export default function EventsPage() {
  const [events, setEvents] = useState<RHEvent[]>([]);
  const [current, setCurrent] = useState(new Date());
  const [loading, setLoading] = useState(false);

  const [openAdd, setOpenAdd] = useState(false);
  const [editing, setEditing] = useState<RHEvent|null>(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [selected, setSelected] = useState<RHEvent|null>(null);

  const monthKey = format(current, 'yyyy-MM');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await hrApi.events.list(monthKey);
      const items: RHEvent[] = (data?.items || []).map((e: any) => ({
        ...e, color: e.color || COLORS[e.type] || COLORS.other
      }));
      setEvents(items);
    } finally { setLoading(false); }
  };
  useEffect(()=>{ load(); /* eslint-disable-next-line */ }, [monthKey]);

  const monthStart = startOfMonth(current);
  const monthEnd   = endOfMonth(monthStart);
  const startDate  = startOfWeek(monthStart, { locale: fr });
  const endDate    = endOfWeek(monthEnd, { locale: fr });

  const eventsByDay = useMemo(()=> (day: Date) => {
    return events.filter(e =>
      isSameDay(typeof e.start==='string' ? parseISO(e.start) : new Date(e.start), day)
    );
  }, [events]);

  const onAddSaved = (e: RHEvent) => {
    setEvents(prev => {
      if (e._id && prev.some(p=>p._id===e._id)) return prev.map(p=>p._id===e._id ? e : p);
      return [...prev, e];
    });
  };

  const updateEvent = async (patch: Partial<RHEvent>) => {
    if (!selected?._id) return;
    const { data } = await hrApi.events.update(selected._id, patch);
    setEvents(prev => prev.map(e => e._id===data._id ? data : e));
    setSelected(data);
  };

  const deleteEvent = async () => {
    if (!selected?._id) return;
    if (!confirm('Supprimer cet événement ?')) return;
    await hrApi.events.remove(selected._id);
    setEvents(prev => prev.filter(e => e._id !== selected._id));
    setOpenDetail(false); setSelected(null);
  };

  const renderDaysHeader = () => {
    const labels: React.ReactNode[] = [];
    let d = startDate;
    const fmt = 'EEEEEE';
    for (let i=0;i<7;i++) {
      labels.push(
        <div key={`h-${i}`}
          className="text-center font-semibold text-sm py-3 bg-gradient-to-br from-slate-50 to-slate-100 border-b-2 border-slate-200 text-slate-600">
          {format(d, fmt, { locale: fr })}
        </div>
      );
      d = addDays(d, 1);
    }
    return labels;
  };

  const renderCells = () => {
    const rows: React.ReactNode[] = [];
    let cells: React.ReactNode[] = [];
    let d = startDate;

    while (d <= endDate) {
      for (let i=0;i<7;i++) {
        const day = d;
        const items = eventsByDay(day);
        const inMonth = isSameMonth(day, monthStart);
        const today = isToday(day);

        cells.push(
          <div
            key={day.toISOString()}
            className={[
              'min-h-[120px] border border-slate-200 p-2 cursor-pointer transition-all duration-300',
              'hover:bg-slate-50 hover:shadow-md group',
              !inMonth ? 'bg-slate-50/50 text-slate-400' : '',
              today ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200' : ''
            ].join(' ')}
            onClick={() => { setEditing(null); setOpenAdd(true); }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={[
                  "text-sm font-medium inline-flex items-center justify-center w-7 h-7 rounded-full transition-all",
                  today ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg scale-110" : "group-hover:bg-slate-200"
              ].join(' ')}>
                {format(day,'d')}
              </span>
              {items.length>0 && <Badge variant="secondary" className="text-xs h-5 px-1.5">{items.length}</Badge>}
            </div>
            <div className="space-y-1">
              {items.slice(0,3).map((ev, idx) => (
                <div key={ev._id || idx}
                  onClick={(e)=>{ e.stopPropagation(); setSelected(ev); setOpenDetail(true); }}
                  className="text-xs p-1.5 rounded-md cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-md"
                  style={{ background: `linear-gradient(135deg, ${ev.color} 0%, ${ev.color}dd 100%)`, color: 'white' }}
                >
                  <div className="font-medium truncate flex items-center gap-1">
                    {ev.location && <MapPin className="h-3 w-3" />}{ev.title}
                  </div>
                </div>
              ))}
              {items.length>3 && <div className="text-xs text-slate-500 font-medium pl-1.5">+{items.length-3} de plus</div>}
            </div>
          </div>
        );
        d = addDays(d, 1);
      }
      rows.push(<div key={`r-${d.toISOString()}`} className="grid grid-cols-7">{cells}</div>);
      cells = [];
    }
    return rows;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-purple-600" />
            Calendrier des Événements
          </h2>
          <p className="text-gray-500">Gérez les réunions, entretiens et événements RH avec style</p>
        </div>
        <Button
          onClick={() => { setEditing(null); setOpenAdd(true); }}
          className="gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transform hover:scale-105 transition-all shadow-lg"
        >
          <Plus className="h-4 w-4" /> Nouvel Événement
        </Button>
      </div>

      <div className="bg-white rounded-xl border shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-4">
          <div className="flex items-center justify-between text-white">
            <Button variant="ghost" onClick={()=>setCurrent(subMonths(current,1))}
              className="text-white hover:bg-white/20"><ChevronLeft className="h-5 w-5" /></Button>
            <div className="flex items-center gap-3">
              <CalendarIcon className="h-5 w-5" />
              <h3 className="text-xl font-bold">{format(current, 'MMMM yyyy', { locale: fr })}</h3>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={()=>setCurrent(new Date())}
                className="text-white hover:bg-white/20">Aujourd'hui</Button>
              <Button variant="ghost" onClick={()=>setCurrent(addMonths(current,1))}
                className="text-white hover:bg白/20"><ChevronRight className="h-5 w-5" /></Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7">{renderDaysHeader()}</div>
        <div className="bg-white">{loading ? <div className="p-12 text-center text-gray-500">Chargement…</div> : renderCells()}</div>
      </div>

      <AddEventModal
        open={openAdd}
        onClose={()=>setOpenAdd(false)}
        onSaved={onAddSaved}
        initial={editing}
      />

      <EventDetailModal
        open={openDetail}
        onClose={()=>setOpenDetail(false)}
        event={selected}
        onUpdate={updateEvent}
        onDelete={deleteEvent}
      />
    </div>
  );
}
