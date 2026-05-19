import { useAuth } from '../../features/auth/context/AuthContext.jsx';
import { AdminDashboard } from '../../features/dashboard/pages/AdminDashboard.jsx';
import { EmployeeDashboard } from '../../features/dashboard/pages/EmployeeDashboard.jsx';
import { ManagerDashboard } from '../../features/dashboard/pages/ManagerDashboard.jsx';

export function RoleHome() {
  const { user } = useAuth();

  if (user?.role === 'ADMIN') return <AdminDashboard />;
  if (user?.role === 'MANAGER') return <ManagerDashboard />;
  return <EmployeeDashboard />;
}

