import { Activity, ClipboardCheck, FileCheck2, Users } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { Panel } from '../../../shared/components/Panel.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { dashboardApi } from '../services/dashboardApi.js';

export function AdminDashboard() {
  const { data, loading } = useApi(() => dashboardApi.admin(), []);

  const goalData = data?.reports?.goals?.map((item) => ({ name: item.status, value: item.count })) || [];

  if (loading) return <div className="text-slate-500">Loading admin dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Admin / HR dashboard</p>
        <h2 className="text-2xl font-semibold text-slate-950">Cycle governance and reporting</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Users" value={data.users.length} icon={Users} />
        <KpiCard label="Goal states" value={goalData.length} tone="green" icon={FileCheck2} />
        <KpiCard label="Check-in quarters" value={data.reports.checkIns.length} tone="amber" icon={ClipboardCheck} />
        <KpiCard label="Audit trail" value="Enabled" tone="rose" icon={Activity} />
      </div>
      <Panel title="Goal status distribution">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={goalData} dataKey="value" nameKey="name" outerRadius={110} label>
                {goalData.map((entry, index) => <Cell key={entry.name} fill={['#0f172a', '#10b981', '#f59e0b', '#ef4444'][index % 4]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
