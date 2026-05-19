import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const demoUsers = [
  ['Admin', 'admin@atomquest.local', 'Admin@123'],
  ['Manager', 'manager@atomquest.local', 'Manager@123'],
  ['Employee', 'employee@atomquest.local', 'Employee@123'],
];

export function LoginPage() {
  const { login, user } = useAuth();
  const [form, setForm] = useState({ email: 'employee@atomquest.local', password: 'Employee@123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-950 lg:grid-cols-[1fr_520px]">
      <section className="flex items-center p-8 lg:p-16">
        <div className="max-w-2xl text-white">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-300">In-House Goal Setting & Tracking Portal</p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight lg:text-7xl">Performance cycles without spreadsheet chaos.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Create goals, approve sheets, track quarterly achievements, export reports, and keep every change auditable.</p>
        </div>
      </section>
      <section className="flex items-center bg-white p-6">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-slate-950">Sign in</h2>
          <p className="mt-2 text-sm text-slate-500">Use seeded dummy credentials after running backend seed.</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-950 focus:outline-none" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input type="password" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-slate-950 focus:outline-none" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            {error ? <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}
            <button disabled={loading} className="w-full rounded-lg bg-slate-950 px-4 py-2.5 font-semibold text-white disabled:opacity-60">
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>
          <div className="mt-6 space-y-2">
            {demoUsers.map(([label, email, password]) => (
              <button key={email} onClick={() => setForm({ email, password })} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-sm hover:bg-slate-50">
                <span className="font-semibold">{label}</span> · {email}
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
