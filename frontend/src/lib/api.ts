import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove("access_token");
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: {
    tenant_name: string;
    tenant_slug: string;
    industry?: string;
    admin_email: string;
    admin_password: string;
    admin_full_name: string;
  }) => api.post("/auth/register", data),
  me: () => api.get("/auth/me"),
};

export const cameraApi = {
  list: () => api.get("/cameras/"),
  create: (data: unknown) => api.post("/cameras/", data),
  update: (id: string, data: unknown) => api.patch(`/cameras/${id}`, data),
  delete: (id: string) => api.delete(`/cameras/${id}`),
};

export const moduleApi = {
  available: () => api.get("/modules/available"),
  tenant: () => api.get("/modules/tenant"),
  toggle: (key: string, enabled: boolean, config?: unknown) =>
    api.post(`/modules/${key}/toggle`, { is_enabled: enabled, config }),
};

export const detectionApi = {
  list: (params?: Record<string, unknown>) => api.get("/detections/", { params }),
  get: (id: string) => api.get(`/detections/${id}`),
};

export const alertApi = {
  list: (params?: Record<string, unknown>) => api.get("/alerts/", { params }),
  update: (id: string, status: string) => api.patch(`/alerts/${id}`, { status }),
  counts: () => api.get("/alerts/summary/counts"),
};

export const analyticsApi = {
  dashboard: () => api.get("/analytics/dashboard"),
  timeseries: (days?: number) => api.get("/analytics/timeseries", { params: { days } }),
};

export const reportApi = {
  list: () => api.get("/reports/"),
  create: (data: unknown) => api.post("/reports/", data),
  get: (id: string) => api.get(`/reports/${id}`),
};

export const userApi = {
  list: () => api.get("/users/"),
  create: (data: unknown) => api.post("/users/", data),
  update: (id: string, data: unknown) => api.patch(`/users/${id}`, data),
};
