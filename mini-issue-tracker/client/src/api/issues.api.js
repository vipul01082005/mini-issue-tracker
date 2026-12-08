import api from './axios.js';
export const issuesApi = {
  list: (params) => api.get('/api/issues', { params }),
  create: (payload) => api.post('/api/issues', payload),
  update: (id, payload) => api.patch(`/api/issues/${id}`, payload),
  remove: (id) => api.delete(`/api/issues/${id}`)
};
