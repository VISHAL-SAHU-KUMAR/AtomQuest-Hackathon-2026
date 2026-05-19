import { api } from '../../../shared/lib/apiClient.js';

export const authApi = {
  me: () => api.get('/auth/me').then((response) => response.data.user),
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((response) => response.data),
  logout: () => api.post('/auth/logout').then((response) => response.data),
};

