import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar';

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => {
      const u = localStorage.getItem('user');
      setUser(u ? JSON.parse(u) : null);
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
    setUser(null);
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="border-b bg-white/70 backdrop-blur sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="w-8 h-8 rounded-xl grid place-content-center bg-indigo-100 text-indigo-600">🎯</span>
          JobFindr
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link to="/findwork" className="hover:text-indigo-600">Find Work</Link>
          <Link to="/myjobs" className="hover:text-indigo-600">My Jobs</Link>
          <Link to="/post" className="hover:text-indigo-600">Post a Job</Link>
          {user?.role === 'admin' && (
    <Link to="/admin" className="hover:text-indigo-600">Admin</Link>
  )}
        </nav>
   
        {!user ? (
          <div className="flex items-center gap-2">
            <Link to="/login" className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white">Login</Link>
            <Link to="/register" className="px-3 py-1.5 rounded-lg border">Register</Link>
          </div>
        ) : (
          <div className="relative" ref={ref}>
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-3 rounded-full px-2 py-1 hover:bg-gray-100"
              aria-label="Open profile menu"
            >
              <Avatar user={user} size={36} />
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium leading-4">Hi, {user.name?.split(' ')[0] || 'User'}</div>
                <div className="text-[11px] text-gray-500">{user.role || 'jobseeker'}</div>
              </div>
             

            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border bg-white shadow-xl p-3">
                <div className="flex items-center gap-3 p-2">
                  <Avatar user={user} size={44} />
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </div>
                <div className="my-2 border-t" />
                <Link
                  to="/settings"
                  className="block px-3 py-2 rounded-lg hover:bg-gray-100 text-sm"
                  onClick={() => setOpen(false)}
                >
                  Settings
                </Link>
                <button
                  onClick={logout}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 text-sm"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
