export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'admin' | 'manager' | 'cashier' | 'customer';
  twoFAEnabled: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: 'dona' | 'm3' | 'kg' | 'tonna';
  stock: number;
  image?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  customerId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface DashboardStats {
  revenue: number;
  orders: number;
  stockValue: number;
  lowStock: number;
  revenueSeries: { date: string; value: number }[];
}

export interface FinanceTransaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description?: string;
  createdAt: string;
  createdBy: string;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  series: { date: string; income: number; expense: number }[];
}

export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  stock: number;
  unit: string;
  minStock: number;
  location?: string;
  lastUpdated: string;
}

export interface InventoryAdjustment {
  productId: string;
  delta: number;
  reason: string;
}

export interface OrderQuery {
  status?: Order['status'];
  from?: string;
  to?: string;
  customerId?: string;
  page?: number;
  limit?: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface LoginResponse {
  requires2FA: boolean;
  tempToken?: string;
  token?: string;
  user?: User;
  needsSetup?: boolean;
  qrCodeUrl?: string;
  secret?: string;
}

export type Role = 'admin' | 'manager' | 'cashier' | 'customer';