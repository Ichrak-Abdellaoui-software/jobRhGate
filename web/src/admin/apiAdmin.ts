import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
});

api.interceptors.request.use((config) => {
  const t = localStorage.getItem('token');
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

export default {
  metrics: () => api.get('/admin/metrics'),
  chartsJobsDaily: (days = 60) => api.get('/admin/charts/jobs/daily', { params: { days } }),
  chartsAppsDaily: (days = 7)  => api.get('/admin/charts/applications/daily', { params: { days } }),


  users:   (params: any = {}) => api.get('/admin/users', { params }),
  createUser: (body: any) => api.post('/admin/users', body),
  updateUser: (id: string, body: any) => api.patch(`/admin/users/${id}`, body),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),
};
