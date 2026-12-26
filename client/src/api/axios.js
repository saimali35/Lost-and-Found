import axios from 'axios';
import { TOKEN_STORAGE_KEY } from '../utils/constants.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000, // photo uploads can take a while
});

// send the JWT with every request
api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// an expired or invalid token is removed so the app treats the user as logged out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    return Promise.reject(error);
  },
);

export default api;
