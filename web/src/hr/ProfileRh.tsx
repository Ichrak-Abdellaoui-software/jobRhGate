
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Mail, ShieldCheck, User2, Briefcase, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Me = { name?: string; email?: string; role?: string; avatar?: string; avatarUrl?: string };

const API_BASE = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';
const abs = (u?: string) => (!u ? '' : u.startsWith('http') ? u : `${API_BASE}${u}`);

function getMe(): Me | null {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}
function initials(n?: string) {
  if (!n) return 'U';
  return n.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
}

export default function ProfileRh({
  onNewOffer,
  onProfileUpdated, 
}: {
  onNewOffer?: () => void;
  onProfileUpdated?: () => void;
}) {
  const me = useMemo(getMe, []);
  const navigate = useNavigate();

  const avatarSrc =
    me?.avatarUrl ? abs(me.avatarUrl) :
    me?.avatar    ? abs(`/uploads/avatars/${me.avatar}`) : '';

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth:changed'));
    navigate('/login');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-3xl border bg-white shadow-sm"
    >

      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 opacity-25 blur-2xl" />
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
          
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt=""
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-white shadow"
              />
            ) : (
              <div className="h-14 w-14 rounded-2xl grid place-content-center bg-indigo-600 text-white font-semibold">
                {initials(me?.name || me?.email)}
              </div>
            )}
            <div>
              <div className="text-lg font-semibold">{me?.name || 'RH User'}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700 ring-1 ring-indigo-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> {me?.role?.toUpperCase() || 'RH'}
                </span>
                {me?.email && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-2 py-0.5 text-gray-700 ring-1 ring-gray-200">
                    <Mail className="h-3.5 w-3.5" /> {me.email}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="rounded-xl border px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <LogOut className="inline h-4 w-4 -mt-0.5 mr-1" />
            Logout
          </button>
        </div>

      
        <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
          <button
            onClick={onNewOffer}
            className="group rounded-2xl border px-3 py-2 text-left hover:bg-indigo-50 hover:text-indigo-700"
          >
            <PlusCircle className="mb-1 h-4 w-4 opacity-70 group-hover:opacity-100" />
            Nouvelle offre
          </button>
          <button
            onClick={() => navigate('/hr')}
            className="group rounded-2xl border px-3 py-2 text-left hover:bg-violet-50 hover:text-violet-700"
          >
            <Briefcase className="mb-1 h-4 w-4 opacity-70 group-hover:opacity-100" />
            Mes offres
          </button>
          <button
            onClick={() => navigate('/settings')}
            className="group rounded-2xl border px-3 py-2 text-left hover:bg-gray-50"
          >
            <User2 className="mb-1 h-4 w-4 opacity-70 group-hover:opacity-100" />
            Mon profil
          </button>
        </div>
      </div>
    </motion.div>
  );
}
