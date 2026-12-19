import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '@/common/storage/tokenStorage';
import type { ApiError } from '@/common/types/api.types';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; code?: string; errors?: Record<string, string[]> }>) => {
    const status = error.response?.status ?? 500;
    if (status === 401) {
      tokenStorage.clearAuth();
      const path = window.location.pathname;
      if (
        path !== '/login' &&
        path !== '/signup' &&
        path !== '/student/login' &&
        path !== '/student/signup'
      ) {
        window.location.assign(path.startsWith('/student') ? '/student/login' : '/login');
      }
    }

    const normalizedError: ApiError = {
      status,
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred.',
      code: error.response?.data?.code,
      errors: error.response?.data?.errors,
    };

    return Promise.reject(normalizedError);
  }
);

export default apiClient;
