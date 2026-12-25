import axios from 'axios';
import store from '../store/index.js';
import { logout } from '../store/authSlice.js';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const { token } = store.getState().auth;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Jeton expiré ou invalide, sauf pour un mauvais mot de passe au login
    if (error.response?.status === 401 && error.config.url !== '/auth/login') {
      store.dispatch(logout());
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error) =>
  error.response?.data?.message ?? 'Serveur injoignable';

export default api;
