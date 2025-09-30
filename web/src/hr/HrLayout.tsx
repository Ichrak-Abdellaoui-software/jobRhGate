import { NavLink, Outlet } from 'react-router-dom';

export default function HrLayout() {
  const Nav = ({ to, children }: any) => (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        'flex items-center gap-2 rounded-xl px-3 py-2 transition ' +
        (isActive ? 'bg-indigo-600 text-white shadow' : 'hover:bg-gray-100 text-gray-700')
      }
    >
      {children}
    </NavLink>
  );

  return (
    <div className="mx-auto max-w-6xl p-4 lg:grid lg:grid-cols-[220px_1fr] lg:gap-6">
      <aside className="mb-4 lg:mb-0">
        <div className="space-y-2 rounded-2xl border bg-white p-3">
          <Nav to="/hr">🏠 Dashboard</Nav>
          <Nav to="/hr/candidates">📝 Candidatures</Nav>
          <Nav to="/hr/employees">👥 Employés</Nav>
          <Nav to="/hr/events">📆 Événements</Nav> {/* ✅ */}
          <Nav to="/hr/reports">📊 Rapports</Nav>
        </div>
      </aside>
      <main className="min-h-[60vh]">
        <Outlet />
      </main>
    </div>
  );
}
