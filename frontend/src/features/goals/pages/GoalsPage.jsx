import { useMemo, useState } from 'react';
import { EmptyState } from '../../../shared/components/EmptyState.jsx';
import { Panel } from '../../../shared/components/Panel.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { goalsApi } from '../services/goalsApi.js';

const initialGoal = { thrustArea: '', title: '', description: '', uomType: 'NUMERIC_HIGHER', target: '', weightage: 10 };

export function GoalsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialGoal);
  const [message, setMessage] = useState('');
  const { data, loading, error, refresh } = useApi(() => goalsApi.list(), []);
  const goals = data || [];
  const total = useMemo(() => goals.filter((goal) => ['DRAFT', 'RETURNED'].includes(goal.status)).reduce((sum, goal) => sum + Number(goal.weightage), 0), [goals]);

  async function createGoal(event) {
    event.preventDefault();
    setMessage('');
    await goalsApi.create(form);
    setForm(initialGoal);
    setMessage('Goal created.');
    refresh();
  }

  async function submitGoals() {
    await goalsApi.submit();
    setMessage('Goal sheet submitted.');
    refresh();
  }

  async function review(employeeId, decision) {
    await goalsApi.review({ employeeId, decision, comments: decision === 'APPROVE' ? 'Approved by manager.' : 'Please revise the sheet.' });
    refresh();
  }

  const grouped = goals.reduce((acc, goal) => {
    const name = goal.employee?.name || 'My goals';
    acc[name] = [...(acc[name] || []), goal];
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Goal management</p>
        <h2 className="text-2xl font-semibold text-slate-950">Create, submit, approve, and lock goals</h2>
      </div>
      {message ? <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null}

      {user.role === 'EMPLOYEE' ? (
        <Panel title="Create goal" action={<span className="text-sm font-semibold text-slate-600">Draft weightage: {total}%</span>}>
          <form onSubmit={createGoal} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {['thrustArea', 'title', 'target', 'weightage'].map((field) => (
              <input key={field} required placeholder={field} className="rounded-lg border border-slate-300 px-3 py-2" value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
            ))}
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.uomType} onChange={(e) => setForm({ ...form, uomType: e.target.value })}>
              <option value="NUMERIC_HIGHER">Numeric higher is better</option>
              <option value="NUMERIC_LOWER">Numeric lower is better</option>
              <option value="PERCENTAGE_HIGHER">Percentage higher is better</option>
              <option value="PERCENTAGE_LOWER">Percentage lower is better</option>
              <option value="TIMELINE">Timeline</option>
              <option value="ZERO_BASED">Zero-based</option>
            </select>
            <textarea required placeholder="description" className="rounded-lg border border-slate-300 px-3 py-2 md:col-span-2 xl:col-span-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="flex gap-3 md:col-span-2 xl:col-span-3">
              <button className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white">Create goal</button>
              <button type="button" onClick={submitGoals} className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700">Submit sheet</button>
            </div>
          </form>
        </Panel>
      ) : null}

      <Panel title={user.role === 'EMPLOYEE' ? 'My goal sheet' : 'Team submissions'}>
        {loading ? <p className="text-slate-500">Loading goals...</p> : null}
        {!loading && goals.length === 0 ? <EmptyState title="No goals yet" message="Goals will appear here once created or submitted." /> : null}
        <div className="space-y-6">
          {Object.entries(grouped).map(([employeeName, employeeGoals]) => (
            <div key={employeeName}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-950">{employeeName}</h3>
                {user.role !== 'EMPLOYEE' && employeeGoals.some((goal) => goal.status === 'SUBMITTED') ? (
                  <div className="flex gap-2">
                    <button onClick={() => review(employeeGoals[0].employeeId, 'APPROVE')} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">Approve</button>
                    <button onClick={() => review(employeeGoals[0].employeeId, 'REJECT')} className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700">Return</button>
                  </div>
                ) : null}
              </div>
              <div className="overflow-x-auto scrollbar-thin">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-3">Title</th>
                      <th className="px-3 py-3">Thrust</th>
                      <th className="px-3 py-3">UoM</th>
                      <th className="px-3 py-3">Target</th>
                      <th className="px-3 py-3">Weight</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Locked</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employeeGoals.map((goal) => (
                      <tr key={goal.id}>
                        <td className="px-3 py-3 font-medium text-slate-900">{goal.title}</td>
                        <td className="px-3 py-3 text-slate-600">{goal.thrustArea}</td>
                        <td className="px-3 py-3 text-slate-600">{goal.uomType}</td>
                        <td className="px-3 py-3">{goal.target}</td>
                        <td className="px-3 py-3">{goal.weightage}%</td>
                        <td className="px-3 py-3"><StatusBadge value={goal.status} /></td>
                        <td className="px-3 py-3">{goal.locked ? 'Yes' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
