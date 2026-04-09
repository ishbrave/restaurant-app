import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL
});


api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authService = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  seedAdmin: () =>
    api.post('/auth/seed-admin'),
};

export const itemService = {
  getItems: () => api.get('/items'),
  getItemById: (id) => api.get(`/items/${id}`),
  createItem: (data) => api.post('/items', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateItem: (id, data) => api.put(`/items/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteItem: (id) => api.delete(`/items/${id}`),
};

export const orderService = {
  createOrder: (items) => api.post('/orders', { items }),
  getOrders: () => api.get('/orders'),
  getOrderById: (id) => api.get(`/orders/${id}`),
  updateOrderStatus: (id, status) =>
    api.patch(`/orders/${id}/status`, { status }),
  deleteOrder: (id) => api.delete(`/orders/${id}`),
};

export const paymentService = {
  createPayment: (orderId, amountPaid, method = 'card') =>
    api.post('/payments', { orderId, amountPaid, method }),
  getPayments: () => api.get('/payments'),
  getPaymentById: (id) => api.get(`/payments/${id}`),
  deletePayment: (id) => api.delete(`/payments/${id}`),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getItems: () => api.get('/admin/items'),
  getUsers: () => api.get('/admin/users'),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
};

export default api;
