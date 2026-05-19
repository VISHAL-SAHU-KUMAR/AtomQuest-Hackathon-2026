import { api } from '../../../shared/lib/apiClient.js';

export const reportsApi = {
  dashboard: () => api.get('/reports/dashboard').then((response) => response.data),
  achievementExportUrl: () =>
    `${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/reports/achievements.csv`,
};

