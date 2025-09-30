import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

type U = { name?: string; email?: string; role?: string; avatar?: string; avatarUrl?: string };

function initials(name?: string, email?: string) {
  const src = (name || email || 'U').trim();
  return src.split(/\s+/).slice(0,2).map(s=>s[0]?.toUpperCase()).join('');
}

function getAvatar(u: U, apiBase = 'http://localhost:4000') {
  if (u?.avatarUrl) return u.avatarUrl;
  if (u?.avatar)    return `${apiBase}/uploads/avatars/${u.avatar}`;
  return ''; // pas d'image => fallback initiales
}

export default function AdminTopbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState<U | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const apiBase = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    const sync = () => {
      try { setUser(JSON.parse(localStorage.getItem('user') || 'null')); }
      catch { setUser(null); }
    };
    sync();
    window.addEventListener('auth:changed', sync);
    window.addEventListener('storage', sync);
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('auth:changed', sync);
      window.removeEventListener('storage', sync);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setOpen(false);
    navigate('/login');
  };

  const img = getAvatar(user || {}, apiBase);

  return (
    <header className="sticky top-0 z-30 border-b bg-white/70 backdrop-blur">
      <div className="h-14 px-4 flex items-center justify-between">
        <div className="font-semibold">Admin Dashboard</div>

        <div className="relative" ref={ref}>
          <button
            onClick={()=>setOpen(v=>!v)}
            className="flex items-center gap-3 rounded-full px-2 py-1 hover:bg-gray-100"
          >
            {img ? (
              <img
                src={img}
                onError={(e)=>{(e.currentTarget as HTMLImageElement).style.display='none';}}
                alt=""
                className="h-9 w-9 rounded-full object-cover border"
              />
            ) : (
              <div className="h-9 w-9 rounded-full grid place-content-center border bg-indigo-50 text-indigo-700 text-sm font-semibold">
                {initials(user?.name, user?.email)}
              </div>
            )}
            <div className="hidden sm:block text-left">
              <div className="text-sm font-medium leading-4">{user?.name || 'Admin'}</div>
              <div className="text-[11px] text-gray-500">{user?.role || 'admin'}</div>
            </div>
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border bg-white shadow-xl p-3">
              <div className="flex items-center gap-3 p-2">
                {img ? (
                  <img src={img} alt="" className="h-10 w-10 rounded-full object-cover border" />
                ) : (
                  <div className="h-10 w-10 rounded-full grid place-content-center border bg-indigo-50 text-indigo-700 text-sm font-semibold">
                    {initials(user?.name, user?.email)}
                  </div>
                )}
                <div>
                  <div className="font-medium">{user?.name || 'Admin'}</div>
                  <div className="text-xs text-gray-500">{user?.email}</div>
                </div>
              </div>

              <div className="my-2 border-t" />

              {/* Lien vers une page Profil (optionnel) */}
              <Link
                to="/settings"
                className="block px-3 py-2 rounded-lg hover:bg-gray-100 text-sm"
                onClick={()=>setOpen(false)}
              >
                Profile & Settings
              </Link>

              <button
                onClick={logout}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 text-sm text-red-600"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
