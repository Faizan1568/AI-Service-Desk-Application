import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || '⚠️ Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export const incidentsApi = {
  getAll: (params) => api.get('/incidents', { params }),
  getById: (id) => api.get(`/incidents/${id}`),
  create: (data) => api.post('/incidents', data),
  update: (id, data) => api.put(`/incidents/${id}`, data),
  delete: (id) => api.delete(`/incidents/${id}`),
  analyze: (id) => api.post(`/incidents/${id}/analyze`),
  resolve: (id, data) => api.post(`/incidents/${id}/resolve`, data),
  suggestResolution: (id) => api.post(`/incidents/${id}/suggest-resolution`),
  findSimilar: (id) => api.get(`/incidents/${id}/similar`),
  getStats: () => api.get('/incidents/stats'),
};

export const knowledgeApi = {
  getAll: (params) => api.get('/knowledge', { params }),
  getById: (id) => api.get(`/knowledge/${id}`),
  create: (data) => api.post('/knowledge', data),
  update: (id, data) => api.put(`/knowledge/${id}`, data),
  delete: (id) => api.delete(`/knowledge/${id}`),
};

export default api;
