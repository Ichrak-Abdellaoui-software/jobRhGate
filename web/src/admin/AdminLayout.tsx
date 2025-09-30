import { Link, Outlet, useLocation } from 'react-router-dom';
import AdminTopbar from './components/AdminTopbar';

export default function AdminLayout() {
  const { pathname } = useLocation();
  const tab = (to: string, label: string) => (
    <Link
      to={to}
      className={`px-3 py-1.5 rounded-lg ${pathname === to ? 'bg-indigo-600 text-white' : 'hover:bg-gray-100'}`}
    >
      {label}
    </Link>
  );

  return (
    <div className="min-h-screen bg-gray-50">
        <AdminTopbar />
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin</h1>
        
        <nav className="flex gap-2">
          {tab('/admin', 'Dashboard')}
          {tab('/admin/users', 'Users')}
          {tab('/admin/jobs', 'Jobs')}
        </nav>
      
      </div>
      
      <Outlet />
    </div>
    </div>
  );
}
