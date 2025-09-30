import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import AuthLayout from '../components/AuthLayout';
import roleRedirect from '../utils/roleRedirect';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', { email, password });
const { token, user } = res.data;
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
api.defaults.headers.common.Authorization = `Bearer ${token}`;
window.dispatchEvent(new Event('auth:changed'));

const dest = user?.role === 'hr' || user?.role === 'admin' ? '/hr' : '/';
navigate(dest);

      navigate(roleRedirect(user));
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to find great jobs or manage your postings."
      footer={
        <>
          No account? <Link to="/register" className="text-indigo-600 hover:underline">Create one</Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-sm text-gray-700">Email</span>
          <div className="group relative">
            <input
              className="input w-full pl-10"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition-transform group-focus-within:scale-110">📧</span>
          </div>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm text-gray-700">Password</span>
          <div className="group relative">
            <input
              className="input w-full pl-10"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 transition-transform group-focus-within:scale-110">🔒</span>
          </div>
        </label>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-600">
            {error}
          </div>
        )}

        <button className="btn-primary group w-full" disabled={submitting}>
          <span className="inline-block transition-transform group-hover:translate-x-0.5">
            {submitting ? 'Signing in…' : 'Continue'}
          </span>
        </button>

        {(() => {
          try {
            const u = JSON.parse(localStorage.getItem('user') || 'null');
            return u?.role === 'admin' ? (
              <div className="mt-2 text-xs text-indigo-600">
                Tip: your account has admin access. You’ll be redirected to <b>/hr</b>.
              </div>
            ) : null;
          } catch { return null; }
        })()}
      </form>
      
    </AuthLayout>
  );
}
