import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('edutrack_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('edutrack_token');
      localStorage.removeItem('edutrack_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(err, fallback = 'Operation failed') {
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.response?.status === 503 || err?.response?.status === 502 || err?.code === 'ERR_NETWORK') {
    return 'Cannot reach the Spring Boot backend on port 8080. Please start the backend server.';
  }
  if (err?.response?.status === 500) {
    return 'Server error (500): ensure the Spring Boot backend is running on port 8080 and connected to Supabase PostgreSQL.';
  }
  return err?.message || fallback;
}

export default api;
