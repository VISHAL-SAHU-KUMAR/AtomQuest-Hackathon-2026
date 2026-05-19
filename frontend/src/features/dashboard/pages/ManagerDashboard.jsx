import { ClipboardList, TrendingUp, Users, Workflow } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { Panel } from '../../../shared/components/Panel.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { dashboardApi } from '../services/dashboardApi.js';

export function ManagerDashboard() {
  const { data, loading } = useApi(() => dashboardApi.manager(), []);

  const summary = data?.summary || [];
  const pending = summary.reduce((sum, row) => sum + row.pending, 0);
  const avgCompletion = summary.length ? Math.round(summary.reduce((sum, row) => sum + row.completion, 0) / summary.length) : 0;

  if (loading) return <div className="text-slate-500">Loading team dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Manager dashboard</p>
        <h2 className="text-2xl font-semibold text-slate-950">Team approvals and completion</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Team members" value={summary.length} icon={Users} />
        <KpiCard label="Pending approvals" value={pending} tone="amber" icon={ClipboardList} />
        <KpiCard label="Avg completion" value={`${avgCompletion}%`} tone="green" icon={TrendingUp} />
        <KpiCard label="Review workflows" value="Live" tone="blue" icon={Workflow} />
      </div>
      <Panel title="Team completion">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summary}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="completion" fill="#0f172a" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
