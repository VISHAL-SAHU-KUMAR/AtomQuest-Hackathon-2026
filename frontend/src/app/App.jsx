import { Route, Routes } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../features/auth/context/AuthContext.jsx';
import { LoginPage } from '../features/auth/pages/LoginPage.jsx';
import { AuditPage } from '../features/admin/pages/AuditPage.jsx';
import { UsersPage } from '../features/admin/pages/UsersPage.jsx';
import { CheckInsPage } from '../features/check-ins/pages/CheckInsPage.jsx';
import { GoalsPage } from '../features/goals/pages/GoalsPage.jsx';
import { ReportsPage } from '../features/reports/pages/ReportsPage.jsx';
import { AppLayout } from '../layouts/AppLayout.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';
import { RoleHome } from './routes/RoleHome.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<RoleHome />} />
            <Route path="goals" element={<GoalsPage />} />
            <Route path="check-ins" element={<CheckInsPage />} />
            <Route path="reports" element={<ProtectedRoute roles={['MANAGER', 'ADMIN']}><ReportsPage /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute roles={['ADMIN']}><UsersPage /></ProtectedRoute>} />
            <Route path="audit" element={<ProtectedRoute roles={['ADMIN']}><AuditPage /></ProtectedRoute>} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
