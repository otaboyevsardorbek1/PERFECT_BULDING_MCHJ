import axios from 'axios';
import type {
  User, Product, Order, DashboardStats,
  FinanceTransaction, FinanceSummary, InventoryItem, InventoryAdjustment,
  OrderQuery, Paginated, LoginResponse,
} from './types';

// Mavjud FastAPI backend manzili (env orqali o`zgartirilishi mumkin)
const BASE = (typeof process !== 'undefined' && process.env?.VITE_API_URL)
  || (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL)
  || 'http://localhost:8000/api';

// Axios instansiya yaratish — withCredentials: true bo`lgani,
// serverdagi session cookie`larni (WEB_TOKEN_COOKIE) avtomatik yuboradi.
export const api = axios.create({ baseURL: BASE, withCredentials: true });

// So`rov ustiga token qo`shish (agar localStorage-da mavjud bo`lsa)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// JavaScript obyektlari (JSON) kabi emas, aks holda body qiymati sifatida
// to`liq response body qoldirish — frontenddagi CostVisibilityMiddleware
// server tomunda tannarxlarni yashiradi uchun kerak.
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pb_token');
      if (typeof window !== 'undefined') window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ---------- AUTH (mavjud backend integratsiyasi) ----------
export const authApi = {
  login: (phone: string, password: string) =>
    api.post<{ token: string; user: User }('/auth/login', { phone, password }).then(r => r.data),
  verify2FA: (code: string, tempToken: string) =>
    api.post<{ token: string; user: User }('/auth/verify-2fa', { code },
      { headers: { Authorization: `Bearer ${tempToken}` } }).then(r => r.data),
  setup2FA: () =>
    api.post<{ qrCodeUrl: string; secret: string }('/auth/setup-2fa').then(r => r.data),
  enable2FA: (code: string) =>
    api.post<{ success: boolean }('/auth/enable-2fa', { code }).then(r => r.data),
  me: () => api.get<User>('/auth/me').then(r => r.data),
};

// ---------- PRODUCTS ----------
export const productApi = {
  list: () => api.get<Product[]>('/products').then(r => r.data),
  byId: (id: string) => api.get<Product>(`/products/${id}`).then(r => r.data),
  search: (q: string) => api.get<Product[]>('/products', { params: { q } }).then(r => r.data),
};

// ---------- ORDERS ----------
export const ordersApi = {
  list: (q: OrderQuery = {}) =>
    api.get<Order[]>('/orders', { params: q }).then(r => r.data),
  byId: (id: string) => api.get<Order>(`/orders/${id}`).then(r => r.data),
  create: (items: OrderItem[], note?: string) =>
    api.post<Order>('/orders', { items, note }).then(r => r.data),
  updateStatus: (id: string, status: Order['status']) =>
    api.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data),
  cancel: (id: string, reason: string) =>
    api.post<Order>(`/orders/${id}/cancel`, { reason }).then(r => r.data),
};

// ---------- FINANCE ----------
export const financeApi = {
  summary: (range?: { from?: string; to?: string }) =>
    api.get<FinanceSummary>('/finance/summary', { params: range }).then(r => r.data),
  transactions: (range?: { from?: string; to?: string; type?: 'income' | 'expense' }) =>
    api.get<FinanceTransaction[]>('/finance/transactions', { params: range }).then(r => r.data),
  createTransaction: (t: Omit<FinanceTransaction, 'id' | 'createdAt' | 'createdBy'>) =>
    api.post<FinanceTransaction>('/finance/transactions', t).then(r => r.data),
};

// ---------- INVENTORY ----------
export const inventoryApi = {
  list: () => api.get<InventoryItem[]>('/inventory').then(r => r.data),
  lowStock: () => api.get<InventoryItem[]>('/inventory/low-stock').then(r => r.data),
  adjust: (a: InventoryAdjustment) =>
    api.post<InventoryItem>('/inventory/adjust', a).then(r => r.data),
};

// ---------- STATS ----------
export const statsApi = {
  dashboard: () => api.get<DashboardStats>('/stats/dashboard').then(r => r.data),
};