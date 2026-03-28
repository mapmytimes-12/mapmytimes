import axios from "axios";

const GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL;
const API_BASE = `${GATEWAY_URL}/api/v1`;

export const axiosClient = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
  withCredentials: false,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("mmt_access_token") : null;
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as any;
    if (typeof window === "undefined") return Promise.reject(error);

    if (error.response?.status === 503) {
      console.error("Service temporarily unavailable");
      throw new Error("Service temporarily unavailable. Please try again later.");
    }

    if (error.response?.status === 429) {
      throw new Error("Too many requests. Please slow down.");
    }

    if (error.response?.status === 401 && !original?._retry) {
      original._retry = true;
      try {
        const refreshToken = window.localStorage.getItem("mmt_refresh_token");
        if (!refreshToken) throw new Error("No refresh token");
        const res = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken });
        const newToken = res.data.accessToken;
        window.localStorage.setItem("mmt_access_token", newToken);
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newToken}`;
        window.document.cookie = `mmt_access_token=${encodeURIComponent(newToken)}; path=/; samesite=lax`;
        return axiosClient(original);
      } catch {
        window.localStorage.removeItem("mmt_access_token");
        window.localStorage.removeItem("mmt_refresh_token");
        window.localStorage.removeItem("mmt_user");
        window.document.cookie = "mmt_access_token=; Max-Age=0; path=/; samesite=lax";
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const GATEWAY_BASE = GATEWAY_URL;
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL;
