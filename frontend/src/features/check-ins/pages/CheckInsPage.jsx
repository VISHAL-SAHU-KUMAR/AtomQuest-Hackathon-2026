import { useState } from 'react';
import { EmptyState } from '../../../shared/components/EmptyState.jsx';
import { Panel } from '../../../shared/components/Panel.jsx';
import { ProgressBar } from '../../../shared/components/ProgressBar.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { goalsApi } from '../../goals/services/goalsApi.js';
import { checkInsApi } from '../services/checkInsApi.js';

export function CheckInsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ goalId: '', quarter: 'Q1', achievement: '', status: 'ON_TRACK' });
  const { data, loading, refresh } = useApi(async () => {
    const [goals, checkIns] = await Promise.all([goalsApi.list(), checkInsApi.list()]);
    return { goals, checkIns };
  }, []);

  const goals = data?.goals || [];
  const checkIns = data?.checkIns || [];

  async function save(event) {
    event.preventDefault();
    await checkInsApi.upsert(form);
    setForm({ goalId: '', quarter: 'Q1', achievement: '', status: 'ON_TRACK' });
    refresh();
  }

  async function comment(id) {
    const text = window.prompt('Manager comment');
    if (!text) return;
    await checkInsApi.addManagerComment(id, text);
    refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Quarterly check-ins</p>
        <h2 className="text-2xl font-semibold text-slate-950">Planned vs actual achievements</h2>
      </div>
      {user.role === 'EMPLOYEE' ? (
        <Panel title="Submit achievement">
          <form onSubmit={save} className="grid gap-4 md:grid-cols-5">
            <select required className="rounded-lg border border-slate-300 px-3 py-2 md:col-span-2" value={form.goalId} onChange={(e) => setForm({ ...form, goalId: e.target.value })}>
              <option value="">Select approved goal</option>
              {goals.filter((goal) => goal.status === 'APPROVED').map((goal) => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
            </select>
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.quarter} onChange={(e) => setForm({ ...form, quarter: e.target.value })}>
              <option>Q1</option><option>Q2</option><option>Q3</option><option>Q4</option>
            </select>
            <input required placeholder="achievement" className="rounded-lg border border-slate-300 px-3 py-2" value={form.achievement} onChange={(e) => setForm({ ...form, achievement: e.target.value })} />
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="NOT_STARTED">Not Started</option>
              <option value="ON_TRACK">On Track</option>
              <option value="COMPLETED">Completed</option>
              <option value="AT_RISK">At Risk</option>
            </select>
            <button className="rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white md:col-span-5">Save check-in</button>
          </form>
        </Panel>
      ) : null}
      <Panel title="Check-in history">
        {loading ? <p className="text-slate-500">Loading check-ins...</p> : null}
        {!loading && checkIns.length === 0 ? <EmptyState title="No check-ins" message="Quarterly updates will appear here." /> : null}
        <div className="grid gap-4">
          {checkIns.map((checkIn) => (
            <article key={checkIn.id} className="rounded-lg border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">{checkIn.goal.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{checkIn.goal.employee?.name} · {checkIn.quarter} · Achievement {checkIn.achievement}</p>
                </div>
                <StatusBadge value={checkIn.status} />
              </div>
              <div className="mt-4"><ProgressBar value={checkIn.progressScore} /></div>
              <p className="mt-2 text-sm text-slate-500">Progress score: {checkIn.progressScore}%</p>
              {checkIn.managerComment ? <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{checkIn.managerComment}</p> : null}
              {user.role !== 'EMPLOYEE' ? <button onClick={() => comment(checkIn.id)} className="mt-3 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">Add comment</button> : null}
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
}
