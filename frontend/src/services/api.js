import axios from 'axios';

// In development: CRA proxy forwards /api/* and /uploads/* to localhost:5001
// In production: Express serves everything on the same origin — relative URLs just work
export const PHOTO_BASE = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5001';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('email');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password) => api.post('/auth/register', { email, password }),
};

export const criminalsAPI = {
  getAll: (params = {}) => api.get('/criminals', { params }),
  getById: (id) => api.get(`/criminals/${id}`),
  create: (formData) =>
    api.post('/criminals', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) =>
    api.put(`/criminals/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/criminals/${id}`),
};

export default api;
