import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Panel } from '../../../shared/components/Panel.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { reportsApi } from '../services/reportsApi.js';

export function ReportsPage() {
  const { data, loading } = useApi(() => reportsApi.dashboard(), []);
  const checkIns = data?.checkIns?.map((row) => ({ quarter: row.quarter, avg: Math.round(row.avgProgress || 0), count: row.count })) || [];

  function exportCsv() {
    window.open(reportsApi.achievementExportUrl(), '_blank');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">Reporting</p>
          <h2 className="text-2xl font-semibold text-slate-950">Completion tracking and exports</h2>
        </div>
        <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 font-semibold text-white">
          <Download size={18} />
          Export CSV
        </button>
      </div>
      <Panel title="Quarter over quarter progress">
        {loading ? <p className="text-slate-500">Loading reports...</p> : null}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={checkIns}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="quarter" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="avg" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  );
}
