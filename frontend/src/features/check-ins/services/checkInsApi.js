import { api } from '../../../shared/lib/apiClient.js';

export const checkInsApi = {
  list: () => api.get('/check-ins').then((response) => response.data.checkIns),
  upsert: (payload) => api.post('/check-ins', payload).then((response) => response.data.checkIn),
  addManagerComment: (checkInId, comment) =>
    api.patch(`/check-ins/${checkInId}/comment`, { comment }).then((response) => response.data.checkIn),
};

