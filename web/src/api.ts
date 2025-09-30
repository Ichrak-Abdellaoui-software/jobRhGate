// src/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  withCredentials: false,
});

api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  (err) => {
    if (err?.response?.status === 401) {
     
      if (!location.pathname.startsWith('/login')) {
        localStorage.removeItem('token');
        location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search);
      }
    }
    return Promise.reject(err);
  }
);

export default api;
