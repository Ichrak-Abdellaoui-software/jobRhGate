import { Navigate } from 'react-router-dom';
import roleRedirect from '../utils/roleRedirect';

function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}

export default function AdminRoute({ children }: { children: JSX.Element }) {
  const u = getUser();
  if (!u) return <Navigate to="/login" replace />;
  return u.role === 'admin' ? children : <Navigate to={roleRedirect(u)} replace />;
}
