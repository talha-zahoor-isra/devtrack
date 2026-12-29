import axios from 'axios';
export const api = axios.create({ baseURL: '/api', timeout: 15000 });
api.interceptors.request.use((c) => {
  const t = localStorage.getItem('token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
api.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !e.config.url.startsWith('/auth/login')) {
    localStorage.removeItem('token');
    window.location.assign('/login');
  }
  return Promise.reject(new Error(e.response?.data?.message || 'Cannot reach the server'));
});
