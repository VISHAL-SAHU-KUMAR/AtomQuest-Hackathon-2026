import { api } from '../../../shared/lib/apiClient.js';

export const adminApi = {
  listUsers: () => api.get('/admin/users').then((response) => response.data.users),
  createUser: (payload) => api.post('/admin/users', payload).then((response) => response.data.user),
  updateUser: (userId, payload) => api.patch(`/admin/users/${userId}`, payload).then((response) => response.data.user),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  unlockGoals: (employeeId) => api.post('/admin/unlock-goals', { employeeId }).then((response) => response.data),
  assignSharedGoal: (payload) => api.post('/admin/shared-goals', payload).then((response) => response.data.sharedGoal),
  auditLogs: () => api.get('/admin/audit-logs').then((response) => response.data.logs),
};

