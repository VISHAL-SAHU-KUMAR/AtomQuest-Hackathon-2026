import { adminApi } from '../../admin/services/adminApi.js';
import { checkInsApi } from '../../check-ins/services/checkInsApi.js';
import { goalsApi } from '../../goals/services/goalsApi.js';
import { reportsApi } from '../../reports/services/reportsApi.js';

export const dashboardApi = {
  async employee() {
    const [goals, checkIns] = await Promise.all([goalsApi.list(), checkInsApi.list()]);
    return { goals, checkIns };
  },
  async manager() {
    const [summary, reports] = await Promise.all([goalsApi.teamSummary(), reportsApi.dashboard()]);
    return { summary, reports };
  },
  async admin() {
    const [reports, users] = await Promise.all([reportsApi.dashboard(), adminApi.listUsers()]);
    return { reports, users };
  },
};

