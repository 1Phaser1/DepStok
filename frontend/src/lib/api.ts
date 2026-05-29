import axios, { type AxiosRequestConfig } from 'axios';

declare global {
  interface Window {
    depoStokDesktop?: {
      apiBaseUrl?: string;
      platform?: string;
    };
  }
}

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export const API_BASE_URL =
  window.depoStokDesktop?.apiBaseUrl?.replace(/\/$/, '') ??
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('depostok_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        return Promise.reject(
          new Error('Sunucuya bağlanılamadı. Backend çalışıyor mu kontrol edin.'),
        );
      }

      const status = error.response.status;
      const requestUrl = error.config?.url ?? '';

      if (status === 401 && requestUrl.includes('/auth/login')) {
        return Promise.reject(new Error('E-posta veya şifre hatalı.'));
      }

      if (status === 401 || status === 403) {
        return Promise.reject(new Error('Yetkiniz bulunmuyor.'));
      }

      const message =
        error.response.data?.message ??
        'İşlem sırasında beklenmeyen bir hata oluştu.';
      return Promise.reject(new Error(message));
    }

    return Promise.reject(
      new Error('İşlem sırasında beklenmeyen bir hata oluştu.'),
    );
  },
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig) {
  const response = await apiClient.get<ApiEnvelope<T>>(url, config);
  return response.data.data;
}

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
) {
  const response = await apiClient.post<ApiEnvelope<T>>(url, data, config);
  return response.data.data;
}

export async function apiPatch<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
) {
  const response = await apiClient.patch<ApiEnvelope<T>>(url, data, config);
  return response.data.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig) {
  const response = await apiClient.delete<ApiEnvelope<T>>(url, config);
  return response.data.data;
}
