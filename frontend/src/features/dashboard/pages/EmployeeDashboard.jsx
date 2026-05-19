import { CheckCircle2, Lock, Target, TimerReset } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { Panel } from '../../../shared/components/Panel.jsx';
import { ProgressBar } from '../../../shared/components/ProgressBar.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { dashboardApi } from '../services/dashboardApi.js';

const colors = ['#0f172a', '#10b981', '#f59e0b', '#ef4444'];

export function EmployeeDashboard() {
  const { data, loading } = useApi(() => dashboardApi.employee(), []);

  const goals = data?.goals || [];
  const approved = goals.filter((goal) => goal.status === 'APPROVED').length;
  const locked = goals.filter((goal) => goal.locked).length;
  const weightage = goals.reduce((sum, goal) => sum + Number(goal.weightage), 0);
  const chartData = ['DRAFT', 'SUBMITTED', 'APPROVED', 'RETURNED'].map((status) => ({ name: status, value: goals.filter((goal) => goal.status === status).length }));

  if (loading) return <div className="text-slate-500">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Employee dashboard</p>
        <h2 className="text-2xl font-semibold text-slate-950">My goals and quarterly progress</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Goals" value={goals.length} helper="Maximum 8 goals per cycle" icon={Target} />
        <KpiCard label="Approved" value={approved} tone="green" icon={CheckCircle2} />
        <KpiCard label="Locked" value={locked} tone="amber" icon={Lock} />
        <KpiCard label="Weightage" value={`${weightage}%`} helper="Must equal 100% before submit" icon={TimerReset} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Panel title="Goal sheet">
          <div className="space-y-4">
            {goals.map((goal) => (
              <div key={goal.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">{goal.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{goal.thrustArea} · Target {goal.target}</p>
                  </div>
                  <StatusBadge value={goal.status} />
                </div>
                <div className="mt-4">
                  <ProgressBar value={goal.checkIns?.at(-1)?.progressScore || 0} />
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Status mix">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
                  {chartData.map((entry, index) => <Cell key={entry.name} fill={colors[index]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
