// src/App.tsx
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import FindWork from './pages/FindWork';
import Login from './pages/Login';
import Register from './pages/Register';
import PostJob from './pages/PostJob';
import MyJobs from './pages/MyJobs';
import JobDetails from './pages/JobDetails';
import Settings from './pages/Settings';

// --- Admin ---
import AdminRoute from './admin/AdminRoute';
import AdminLayout from './admin/AdminLayout';
import AdminDashboard from './admin/pages/Dashboard';
import AdminJobsPage from './admin/JobsPage';
import AdminJobEditPage from './admin/JobEditPage';
import AdminUsersPage from './admin/UsersPage';

// --- HR ---
import HrRoute from './hr/HrRoute';
import HrLayout from './hr/HrLayout';
import HrDashboard from './hr/DashboardRh';
import HrCandidatesPage from './hr/HrCandidatesPage'; // ⬅️ crée/ajuste ce fichier si besoin
import EmployeesTable from './hr/EmployeesTable';
import HrReportsPage from './hr/HrReportsPage';
import EventsPage from './hr/EventsPage';
// import HrEmployeesPage from './hr/HrEmployeesPage'; // (optionnel)

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  const { pathname } = useLocation();
  // Cache la navbar publique sur les espaces /admin et /hr
  const hideGlobalNav = /^\/(admin|hr)(\/|$)/.test(pathname);

  return (
    <div>
      {!hideGlobalNav && <Navbar />}

      <Routes>
        {/* --- Public --- */}
        <Route path="/" element={<Home />} />
        <Route path="/findwork" element={<FindWork />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* --- Auth --- */}
        <Route path="/post" element={<PrivateRoute><PostJob /></PrivateRoute>} />
        <Route path="/myjobs" element={<PrivateRoute><MyJobs /></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />

        {/* --- Admin (protégé + layout dédié) --- */}
        <Route
          path="/admin/*"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="jobs/:id" element={<AdminJobEditPage />} />
          <Route path="users" element={<AdminUsersPage />} />
        </Route>

        {/* --- HR (protégé + layout dédié) --- */}
        <Route
          path="/hr/*"
          element={
            <HrRoute>
              <HrLayout />
            </HrRoute>
          }
        >
          <Route index element={<HrDashboard />} />
          <Route path="candidates" element={<HrCandidatesPage />} />
          <Route path="employees" element={<EmployeesTable />} />
          <Route path="reports" element={<HrReportsPage />} />
          <Route path= 'events' element={ <EventsPage />} /> ,  

        </Route>
      </Routes>

      {!hideGlobalNav && (
        <footer className="mt-12 py-8 text-center text-sm text-gray-500">
          © 2025 JobFindr. All rights reserved.
        </footer>
      )}
    </div>
  );
}
