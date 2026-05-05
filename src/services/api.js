// services/api.js — cliente HTTP do painel admin
import axios from 'axios';

// instância axios apontando para o backend Node.js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000, // 15s (uploads podem demorar mais)
  headers: { 'Content-Type': 'application/json' },
});

// injeta token JWT do admin em todas as requisições
api.interceptors.request.use(config => {
  const token = localStorage.getItem('edukids_admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// redireciona para login se token expirar
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('edukids_admin_token');
      window.location.href = '/login'; // força redirect para login
    }
    return Promise.reject(err);
  }
);

// ---- AUTH ----
export const adminLogin = (email, password) =>
  api.post('/admin/auth/login', { email, password });

export const adminRegister = (email, password) =>
  api.post('/admin/auth/register', { email, password });

// ---- CATEGORIAS ----
export const getCategories = () =>
  api.get('/admin/categories');

export const createCategory = (data) =>
  api.post('/admin/categories', data);

export const updateCategory = (id, data) =>
  api.put(`/admin/categories/${id}`, data);

export const deleteCategory = (id) =>
  api.delete(`/admin/categories/${id}`);

export const toggleCategory = (id, active) =>
  api.patch(`/admin/categories/${id}/toggle`, { active });

// ---- ATIVIDADES ----
export const getActivities = (categoryId) =>
  api.get(`/admin/activities`, { params: { categoryId } });

export const createActivity = (data) =>
  api.post('/admin/activities', data);

export const updateActivity = (id, data) =>
  api.put(`/admin/activities/${id}`, data);

export const deleteActivity = (id) =>
  api.delete(`/admin/activities/${id}`);

export const toggleActivity = (id, active) =>
  api.patch(`/admin/activities/${id}/toggle`, { active });

// ---- UPLOAD DE IMAGEM (Cloudinary via backend) ----
export const uploadImage = (file, folder = 'activities') => {
  const formData = new FormData();
  formData.append('image', file);     // arquivo de imagem
  formData.append('folder', folder);  // pasta no Cloudinary
  return api.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }, // header correto para upload
  });
};

// ---- OPÇÕES DE RESPOSTA ----
export const getOptions = (activityId) =>
  api.get(`/admin/activities/${activityId}/options`);

export const createOption = (activityId, data) =>
  api.post(`/admin/activities/${activityId}/options`, data);

export const updateOption = (activityId, optionId, data) =>
  api.put(`/admin/activities/${activityId}/options/${optionId}`, data);

export const deleteOption = (activityId, optionId) =>
  api.delete(`/admin/activities/${activityId}/options/${optionId}`);

export default api;
