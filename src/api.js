import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fraudguard_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const login = (data) => api.post('/auth/login', data).then(res => res.data);
export const register = (data) => api.post('/auth/register', data).then(res => res.data);
export const updateProfile = (data) => api.put('/auth/update', data).then(res => res.data);

// Transactions
export const getStats = () => api.get('/transactions/stats').then(res => res.data);
export const getTransactions = () => api.get('/transactions').then(res => res.data);
export const submitTransaction = (data) => api.post('/transactions/analyze', data).then(res => res.data);
export const uploadDataset = (formData) => api.post('/transactions/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
}).then(res => res.data);
