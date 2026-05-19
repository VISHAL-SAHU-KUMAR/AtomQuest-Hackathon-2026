import { api } from '../../../shared/lib/apiClient.js';

export const goalsApi = {
  list: () => api.get('/goals').then((response) => response.data.goals),
  create: (payload) => api.post('/goals', payload).then((response) => response.data.goal),
  update: (goalId, payload) => api.patch(`/goals/${goalId}`, payload).then((response) => response.data.goal),
  submit: () => api.post('/goals/submit').then((response) => response.data),
  review: (payload) => api.post('/goals/review', payload).then((response) => response.data),
  teamSummary: () => api.get('/goals/analytics/team').then((response) => response.data.summary),
};

