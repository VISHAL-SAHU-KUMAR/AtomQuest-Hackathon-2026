import { useState } from 'react';
import { Panel } from '../../../shared/components/Panel.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { adminApi } from '../services/adminApi.js';

export function UsersPage() {
  const [form, setForm] = useState({ name: '', email: '', password: 'Welcome@123', role: 'EMPLOYEE', department: '', managerId: '' });
  const { data, loading, refresh } = useApi(() => adminApi.listUsers(), []);
  const users = data || [];
  const managers = users.filter((user) => user.role === 'MANAGER');

  async function create(event) {
    event.preventDefault();
    await adminApi.createUser({ ...form, managerId: form.managerId || null });
    setForm({ name: '', email: '', password: 'Welcome@123', role: 'EMPLOYEE', department: '', managerId: '' });
    refresh();
  }

  async function remove(id) {
    if (!window.confirm('Delete this user?')) return;
    await adminApi.deleteUser(id);
    refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Admin</p>
        <h2 className="text-2xl font-semibold text-slate-950">User management and hierarchy</h2>
      </div>
      <Panel title="Create user">
        <form onSubmit={create} className="grid gap-4 md:grid-cols-3">
          {['name', 'email', 'password', 'department'].map((field) => (
            <input key={field} required={field !== 'department'} placeholder={field} className="rounded-lg border border-slate-300 px-3 py-2" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
          ))}
          <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="EMPLOYEE">Employee</option>
            <option value="MANAGER">Manager</option>
            <option value="ADMIN">Admin / HR</option>
          </select>
          <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.managerId} onChange={(e) => setForm({ ...form, managerId: e.target.value })}>
            <option value="">No manager</option>
            {managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.name}</option>)}
          </select>
          <button className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white md:col-span-3">Create user</button>
        </form>
      </Panel>
      <Panel title="Users">
        {loading ? <p className="text-slate-500">Loading users...</p> : null}
        <div className="overflow-x-auto scrollbar-thin">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-3 py-3">Name</th><th className="px-3 py-3">Email</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Department</th><th className="px-3 py-3">Manager</th><th className="px-3 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-3 py-3 font-medium">{user.name}</td>
                  <td className="px-3 py-3">{user.email}</td>
                  <td className="px-3 py-3">{user.role}</td>
                  <td className="px-3 py-3">{user.department}</td>
                  <td className="px-3 py-3">{user.manager?.name || '-'}</td>
                  <td className="px-3 py-3"><button onClick={() => remove(user.id)} className="text-sm font-semibold text-rose-700">Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
