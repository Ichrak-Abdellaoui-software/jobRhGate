import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import AuthLayout from '../components/AuthLayout';
import roleRedirect from '../utils/roleRedirect';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [adminCode, setAdminCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [role, setRole] = useState<'jobseeker'|'employer'|'admin'|'hr'>('jobseeker');
  const [hrCode, setHrCode] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload: any = { name, email, password, role };
      if (role === 'admin') payload.adminCode = adminCode;
      if (role === 'hr')    payload.hrCode    = hrCode;
      const { data } = await api.post('/auth/register', payload);
      const { token, user } = data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      try { api.defaults.headers.common.Authorization = `Bearer ${token}`; } catch {}

      window.dispatchEvent(new Event('auth:changed'));
      navigate(roleRedirect(user));
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join JobFindr and start your journey."
      footer={<>Already have an account? <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-3">
        <input className="input" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Password (min 6)" value={password} onChange={e=>setPassword(e.target.value)} />

      
        <div className="flex rounded-xl border bg-white/70 p-1">
        {(['jobseeker','employer','admin','hr'] as const).map(r => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={
                'flex-1 rounded-lg px-3 py-2 text-sm transition ' +
                (role === r ? 'bg-indigo-600 text-white shadow-sm' : 'hover:bg-gray-100')
              }
            >
              {r === 'jobseeker' ? 'Jobseeker' : r === 'employer' ? 'Employer' : 'Admin'}
            </button>
          ))}
        </div>

     
        {role === 'admin' && (
          <input
            className="input"
            type="password"
            placeholder="Admin invite code"
            value={adminCode}
            onChange={e=>setAdminCode(e.target.value)}
          />
        )}
        {role === 'hr' && (
  <input className="input" type="password" placeholder="HR invite code"
         value={hrCode} onChange={e=>setHrCode(e.target.value)} />
)}

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-2 text-sm text-red-600">
            {error}
          </div>
        )}

        <button className="btn-primary w-full disabled:opacity-60" disabled={submitting}>
          {submitting ? 'Creating…' : 'Sign up'}
        </button>
      </form>
    </AuthLayout>
  );
}
