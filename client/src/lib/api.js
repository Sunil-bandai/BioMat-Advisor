import axios from 'axios';
import { useAuthStore } from '../store/authStore.js';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // An expired or revoked token while logged in means we must log out.
    // A 401 from a failed login (no token yet) is not a logout.
    if (error.response?.status === 401 && useAuthStore.getState().token) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  const serverMessage = error.response?.data?.error?.message;
  if (serverMessage) return serverMessage;
  if (error.request) return 'Cannot reach the server. Is it running?';
  return 'Something went wrong';
}

export default api;
