import { apiRequest } from "./api.js";

function toQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "" && v !== "all") {
      qs.set(k, String(v));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export const restaurantApi = {
  // Menu
  getCategories: () => apiRequest("/menu/categories"),
  getMenuItems: (params) => apiRequest(`/menu/items${toQuery(params)}`),

  // Public forms & ordering
  createOrder: (payload) => apiRequest("/orders", { method: "POST", body: payload }),
  createReservation: (payload) =>
    apiRequest("/reservations", { method: "POST", body: payload }),
  createCatering: (payload) => apiRequest("/catering", { method: "POST", body: payload }),

  // Auth
  login: (payload) =>
    apiRequest("/auth/login", { method: "POST", body: payload, skipAuthRetry: true }),
  register: (payload) =>
    apiRequest("/auth/register", { method: "POST", body: payload, skipAuthRetry: true }),
  logout: () => apiRequest("/auth/logout", { method: "POST", skipAuthRetry: true }),
  me: () => apiRequest("/auth/me"),
  forgotPassword: (email) =>
    apiRequest("/auth/forgot-password", {
      method: "POST",
      body: { email },
      skipAuthRetry: true,
    }),
  resetPassword: (token, password) =>
    apiRequest("/auth/reset-password", {
      method: "POST",
      body: { token, password },
      skipAuthRetry: true,
    }),
  authConfig: () => apiRequest("/auth/config", { skipAuthRetry: true }),

  // Admin
  getAnalytics: (params) => apiRequest(`/admin/analytics${toQuery(params)}`),
  searchBills: (q) => apiRequest(`/admin/bills/search${toQuery({ q })}`),

  getOnlineOrders: (params) => apiRequest(`/admin/online-orders${toQuery(params)}`),
  setOnlineOrderStatus: (id, completed) =>
    apiRequest(`/admin/online-orders/${id}/status`, {
      method: "PATCH",
      body: { completed },
    }),
  setOnlineOrderPayment: (id, payment_status, payment_method) =>
    apiRequest(`/admin/online-orders/${id}/payment`, {
      method: "PATCH",
      body: { payment_status, payment_method },
    }),

  getCounterBills: (params) => apiRequest(`/admin/counter-bills${toQuery(params)}`),
  createCounterBill: (payload) =>
    apiRequest("/admin/counter-bills", { method: "POST", body: payload }),
  deleteCounterBill: (id) =>
    apiRequest(`/admin/counter-bills/${id}`, { method: "DELETE" }),

  createMenuItem: (payload) =>
    apiRequest("/admin/menu/items", { method: "POST", body: payload }),
  updateMenuItem: (id, payload) =>
    apiRequest(`/admin/menu/items/${id}`, { method: "PATCH", body: payload }),
  archiveMenuItem: (id) =>
    apiRequest(`/admin/menu/items/${id}`, { method: "DELETE" }),
  uploadDishPhoto: (file) => {
    const form = new FormData();
    form.append("file", file);
    return apiRequest("/admin/uploads/dish-photo", {
      method: "POST",
      body: form,
      isFormData: true,
    });
  },

  getReservations: (status) => apiRequest(`/admin/reservations${toQuery({ status })}`),
  updateReservationStatus: (id, status) =>
    apiRequest(`/admin/reservations/${id}`, { method: "PATCH", body: { status } }),

  getCatering: (status) => apiRequest(`/admin/catering${toQuery({ status })}`),
  updateCateringStatus: (id, status, agreed_menu_notes) =>
    apiRequest(`/admin/catering/${id}`, {
      method: "PATCH",
      body: { status, agreed_menu_notes },
    }),

  getOwners: () => apiRequest("/admin/owners"),
  grantOwner: (email) =>
    apiRequest("/admin/owners", { method: "POST", body: { email } }),
  revokeOwner: (userId) =>
    apiRequest(`/admin/owners/${userId}`, { method: "DELETE" }),
};
