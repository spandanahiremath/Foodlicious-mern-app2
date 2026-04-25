import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ── REQUEST: attach token ─────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("fl_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ── RESPONSE: safe 401 handling ───────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      // ❗ SAFE cleanup only (NO hard redirect)
      localStorage.removeItem("fl_token");
      localStorage.removeItem("fl_user");

      // Let React handle redirect via AuthContext/ProtectedRoute
      window.dispatchEvent(new Event("auth:logout"));
    }

    return Promise.reject(error);
  }
);

// ── AUTH ─────────────────────────────────────────
export const authAPI = {
  googleLogin: (credential) =>
    api.post("/auth/google", { credential }),

  getMe: () => api.get("/auth/me"),

  logout: () => api.post("/auth/logout"),
};

// ── USER ─────────────────────────────────────────
export const userAPI = {
  getProfile: () => api.get("/user/profile"),

  updateProfile: (data) =>
    api.put("/user/profile", data),

  saveOnboarding: (data) =>
    api.put("/user/onboarding", data),

  updatePreferences: (data) =>
    api.put("/user/preferences", data),
};

// ── MEALS ────────────────────────────────────────
export const mealAPI = {
  getAll: (params) =>
    api.get("/meals", { params }),

  search: (q) =>
    api.get("/meals/search", {
      params: { q },
    }),

  getById: (id) =>
    api.get(`/meals/${id}`),

  seed: () => api.post("/meals/seed"),
};

// ── ORDERS ───────────────────────────────────────
export const orderAPI = {
  create: (items) =>
    api.post("/orders", { items }),

  getAll: () => api.get("/orders"),

  getById: (id) =>
    api.get(`/orders/${id}`),

  review: (id, data) =>
    api.put(`/orders/${id}/review`, data),
};

// ── OTP ──────────────────────────────────────────
export const otpAPI = {
  sendOtp: (phone) =>
    api.post("/auth/send-otp", { phone }),

  verifyOtp: (phone, otp) =>
    api.post("/auth/verify-otp", { phone, otp }),
};

export default api;