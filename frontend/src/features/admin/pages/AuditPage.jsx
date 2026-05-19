import { Panel } from '../../../shared/components/Panel.jsx';
import { useApi } from '../../../shared/hooks/useApi.js';
import { adminApi } from '../services/adminApi.js';

export function AuditPage() {
  const { data, loading } = useApi(() => adminApi.auditLogs(), []);
  const logs = data || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-slate-500">Governance</p>
        <h2 className="text-2xl font-semibold text-slate-950">Audit trail</h2>
      </div>
      <Panel title="Recent changes">
        {loading ? <p className="text-slate-500">Loading audit trail...</p> : null}
        <div className="overflow-x-auto scrollbar-thin">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-3 py-3">Time</th><th className="px-3 py-3">User</th><th className="px-3 py-3">Action</th><th className="px-3 py-3">Entity</th><th className="px-3 py-3">Changed To</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-3 py-3">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="px-3 py-3">{log.user?.name || 'System'}</td>
                  <td className="px-3 py-3 font-semibold">{log.action}</td>
                  <td className="px-3 py-3">{log.entityType}</td>
                  <td className="max-w-md truncate px-3 py-3 text-slate-500">{JSON.stringify(log.newValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
