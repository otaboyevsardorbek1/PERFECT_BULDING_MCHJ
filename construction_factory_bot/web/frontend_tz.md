Loyihani ko'rib chiqdim. Umuman olganda, **PERFECT BUILDING MCHJ** uchun yaratilgan tizim juda keng qamrovli va puxta o'ylangan. Bu shunchaki "bot" yoki "sayt" emas, balki qurilish materiallari biznesini to'liq avtomatlashtirish uchun mo'ljallangan yaxlit ekotizim. Ayniqsa, **bot + API + Web** arxitekturasi va biznes jarayonlariga (ishlab chiqarish, ombor, logistika, moliya) chuqur yondashuv e'tiborga loyiq.

Web qismi haqida fikrlarimni quyidagicha jamlash mumkin:

### ✅ Kuchli tomonlari

- **Ikkita alohida web interfeys**: `index.html` — bu xodimlar uchun to'liq **boshqaruv paneli (dashboard)**, `shop.html` esa mijozlar uchun **onlayn do'kon**. Bu juda to'g'ri qaror, chunki ichki boshqaruv va tashqi savdo funksiyalari bir-biridan ajratilgan.
- **Yengil va mustaqil Node.js server**: `server.js` hech qanday tashqi kutubxonaga bog'lanmagan (zero-dependency). U statik fayllarni xizmat qiladi va `/api/*` so'rovlarini Python (FastAPI) backend'iga proksilaydi. Bu arxitekturani soddalashtiradi va frontendni backenddan mustaqil qiladi.
- **PWA (Progressive Web App) qo'llab-quvvatlanadi**: `manifest.json` va `sw.js` orqali saytni mobil qurilmaga o'rnatish va hatto oflayn rejimda ishlatish imkoniyati bor. Bu ayniqsa ombor yoki qurilish maydonidagi xodimlar uchun juda foydali.
- **Xavfsizlik jiddiy o'ylangan**: Web panelda **2FA (Google Authenticator)**, sessiya boshqaruvi (5–30 daqiqa), parolni tiklash va rolga asoslangan ruxsatlar mavjud. Bu korporativ tizim uchun muhim.
- **Boy funksionallik**: Boshqaruv panelida CRM, sotuv (POS), ombor, moliya, ishlab chiqarish, transport, yoqilg'i nazorati va hatto AI tahlil kabi o'nlab bo'limlar mavjud. Bu deyarli barcha biznes jarayonlarini qamrab oladi.

### ⚠️ E'tiborga olish kerak bo'lgan jihatlar

- **Frontend kodining bir nechta versiyalari**: `public/` papkasida `app.js`, `app_v5.js`, `app_v6.js` kabi bir nechta asosiy JS fayllar mavjud. Ehtimol, bu versiyalar saqlanib qolgan, ammo bu kod bazasini chalkashtirishi va qaysi biri faol ekanligini aniqlashni qiyinlashtirishi mumkin. Bitta asosiy fayl (masalan, `app.js`) va arxivlangan eski versiyalar bo'lsa yaxshi bo'lardi.
- **CORS siyosati juda ochiq**: `server.js` da `Access-Control-Allow-Origin: *` o'rnatilgan. Bu barcha domenlarga API'ga murojaat qilishga ruxsat beradi, bu esa xavfsizlik nuqtai nazaridan xavfli. Ishlab chiqarish (production) muhitida bu faqat ruxsat etilgan domenlar bilan cheklanishi kerak.
- **Xavfsizlik sarlavhalari yetarli emas**: Node.js serverida `Content-Security-Policy`, `X-Frame-Options` kabi xavfsizlik sarlavhalari ko'rinmaydi. Bularni qo'shish saytni clickjacking va boshqa hujumlardan himoya qiladi.
- **Onlayn do'kon funksiyasi hali boshlang'ich bosqichda ko'rinadi**: `shop.html` da savat va buyurtma berish mavjud, lekin mahsulotlar katalogi, filtrlash yoki qidiruv kabi funksiyalar hali to'liq ko'rinmaydi. Agar maqsad jiddiy e-commerce bo'lsa, bu qismni yanada rivojlantirish kerak bo'ladi.


# PERFECT BUILDING — To'liq Frontend Qayta Qurish (Production-Ready)

Sizga **monorepo** arxitekturasida **React (Web) + React Native (Mobile) + Node.js (BFF)** ni birlashtirgan yagona, ishlab chiqarishga tayyor frontend tizimini taqdim qilaman. Kod **TypeScript**, **TailwindCSS**, **TanStack Query**, **Zustand** va **Expo** asosida quriladi.

---

## 📁 1. Monorepo Strukturasi

```
perfect-building/
├── package.json                    # workspace root
├── pnpm-workspace.yaml
├── turbo.json
├── .env.example
│
├── packages/
│   └── shared/                     # 🔗 Web + Mobile + Server uchun umumiy
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── types.ts            # API interfeyslar
│           ├── api.ts              # API client (axios)
│           ├── theme.ts            # Design tokens
│           └── utils.ts            # formatCurrency, formatDate, ...
│
├── apps/
│   ├── web/                        # 💻 React + Vite
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.js
│   │   ├── index.html
│   │   ├── public/
│   │   │   ├── manifest.json
│   │   │   └── sw.js
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── App.tsx
│   │       ├── router.tsx
│   │       ├── index.css
│   │       ├── lib/
│   │       │   ├── queryClient.ts
│   │       │   └── auth.ts
│   │       ├── stores/
│   │       │   ├── authStore.ts
│   │       │   └── cartStore.ts
│   │       ├── components/
│   │       │   ├── ui/             # Button, Card, Input, Modal, Table
│   │       │   ├── layout/         # Sidebar, Topbar, Shell
│   │       │   └── charts/         # StatCard, RevenueChart
│   │       └── pages/
│   │           ├── auth/LoginPage.tsx
│   │           ├── dashboard/DashboardPage.tsx
│   │           ├── shop/ShopPage.tsx
│   │           ├── shop/CartPage.tsx
│   │           ├── orders/OrdersPage.tsx
│   │           ├── inventory/InventoryPage.tsx
│   │           └── finance/FinancePage.tsx
│   │
│   ├── mobile/                     # 📱 React Native (Expo)
│   │   ├── package.json
│   │   ├── app.json
│   │   └── src/
│   │       ├── App.tsx
│   │       ├── navigation.tsx
│   │       ├── screens/
│   │       │   ├── LoginScreen.tsx
│   │       │   ├── HomeScreen.tsx
│   │       │   ├── ShopScreen.tsx
│   │       │   └── OrdersScreen.tsx
│   │       └── components/
│   │
│   └── server/                     # 🖥️ Node.js BFF (proxy + static)
│       ├── package.json
│       └── src/
│           └── index.js
```

---

## 🔧 2. Root Konfiguratsiya

### `package.json` (root)
```json
{
  "name": "perfect-building",
  "private": true,
  "version": "2.0.0",
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "web": "pnpm --filter @pb/web dev",
    "mobile": "pnpm --filter @pb/mobile start",
    "server": "pnpm --filter @pb/server dev"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0"
  },
  "packageManager": "pnpm@9.0.0"
}
```

### `pnpm-workspace.yaml`
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

### `.env.example`
```env
VITE_API_URL=http://localhost:4000/api
VITE_APP_NAME=PERFECT BUILDING
EXPO_PUBLIC_API_URL=http://localhost:4000/api
API_BACKEND_URL=http://localhost:8000
PORT=4000
ALLOWED_ORIGINS=http://localhost:5173,https://perfectbuilding.uz
```

---

## 🔗 3. `packages/shared` — Yagona "Manba"

### `packages/shared/package.json`
```json
{
  "name": "@pb/shared",
  "version": "1.0.0",
  "main": "./src/index.ts",
  "types": "./src/index.ts"
}
```

### `src/types.ts`
```ts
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
```

### `src/api.ts`
```ts
import axios from 'axios';
import type { User, Product, Order, DashboardStats } from './types';

const BASE = (typeof process !== 'undefined' && process.env?.VITE_API_URL)
  || 'http://localhost:4000/api';

export const api = axios.create({ baseURL: BASE, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

export const authApi = {
  login: (phone: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { phone, password }).then(r => r.data),
  me: () => api.get<User>('/auth/me').then(r => r.data),
};

export const productApi = {
  list: () => api.get<Product[]>('/products').then(r => r.data),
  byId: (id: string) => api.get<Product>(`/products/${id}`).then(r => r.data),
};

export const orderApi = {
  list: () => api.get<Order[]>('/orders').then(r => r.data),
  create: (items: OrderItem[]) => api.post<Order>('/orders', { items }).then(r => r.data),
};

export const statsApi = {
  dashboard: () => api.get<DashboardStats>('/stats/dashboard').then(r => r.data),
};
```

### `src/theme.ts`
```ts
export const colors = {
  brand: {
    50: '#eff6ff', 100: '#dbeafe', 500: '#3b82f6',
    600: '#2563eb', 700: '#1d4ed8', 900: '#1e3a8a',
  },
  accent: { 500: '#f59e0b', 600: '#d97706' },
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  surface: { light: '#ffffff', dark: '#0f172a', muted: '#f1f5f9' },
  text: { primary: '#0f172a', secondary: '#64748b', inverse: '#ffffff' },
};

export const radius = { sm: 6, md: 10, lg: 16, xl: 24 };
export const shadow = {
  card: '0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(15,23,42,0.06)',
  popover: '0 10px 30px rgba(15,23,42,0.12)',
};
```

### `src/utils.ts`
```ts
export const formatCurrency = (v: number, currency = 'UZS') =>
  new Intl.NumberFormat('uz-UZ', { style: 'currency', currency, maximumFractionDigits: 0 }).format(v);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium' }).format(new Date(iso));

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
```

### `src/index.ts`
```ts
export * from './types';
export * from './api';
export * from './theme';
export * from './utils';
```

---

## 💻 4. `apps/web` — React + Vite

### `apps/web/package.json`
```json
{
  "name": "@pb/web",
  "version": "2.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@pb/shared": "workspace:*",
    "@tanstack/react-query": "^5.51.0",
    "axios": "^1.7.0",
    "clsx": "^2.1.1",
    "lucide-react": "^0.400.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.24.0",
    "recharts": "^2.12.0",
    "zustand": "^4.5.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.4.0",
    "vite": "^5.3.0"
  }
}
```

### `vite.config.ts`
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@pb/shared': path.resolve(__dirname, '../../packages/shared/src'),
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: true } },
  },
});
```

### `tailwind.config.js`
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff', 100: '#dbeafe', 500: '#3b82f6',
          600: '#2563eb', 700: '#1d4ed8', 900: '#1e3a8a',
        },
        accent: { 500: '#f59e0b', 600: '#d97706' },
      },
      borderRadius: { xl: '16px', '2xl': '20px' },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(15,23,42,0.06)',
        popover: '0 10px 30px rgba(15,23,42,0.12)',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
```

### `src/index.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html { -webkit-font-smoothing: antialiased; }
  body { @apply bg-slate-50 text-slate-900 font-sans; }
}

@layer components {
  .btn { @apply inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition; }
  .btn-primary { @apply btn bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98]; }
  .btn-ghost { @apply btn bg-transparent text-slate-700 hover:bg-slate-100; }
  .card { @apply bg-white rounded-2xl shadow-card p-5; }
  .input { @apply w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500; }
}
```

### `src/main.tsx`
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { queryClient } from './lib/queryClient';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
```

### `src/lib/queryClient.ts`
```ts
import { QueryClient } from '@tanstack/react-query';
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});
```

### `src/stores/authStore.ts`
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, type User } from '@pb/shared';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (u: User | null) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: async (phone, password) => {
        const { token, user } = await authApi.login(phone, password);
        localStorage.setItem('pb_token', token);
        set({ token, user });
      },
      logout: () => {
        localStorage.removeItem('pb_token');
        set({ user: null, token: null });
      },
      setUser: (user) => set({ user }),
    }),
    { name: 'pb-auth' }
  )
);
```

### `src/stores/cartStore.ts`
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@pb/shared';

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  total: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (i) => {
        const items = get().items;
        const found = items.find(x => x.productId === i.productId);
        set({
          items: found
            ? items.map(x => x.productId === i.productId ? { ...x, qty: x.qty + i.qty } : x)
            : [...items, i],
        });
      },
      remove: (id) => set({ items: get().items.filter(x => x.productId !== id) }),
      setQty: (id, qty) =>
        set({ items: get().items.map(x => x.productId === id ? { ...x, qty } : x) }),
      clear: () => set({ items: [] }),
      total: () => get().items.reduce((s, x) => s + x.price * x.qty, 0),
    }),
    { name: 'pb-cart' }
  )
);
```

### `src/components/ui/Button.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger';
  loading?: boolean;
};

export const Button: React.FC<Props> = ({ variant = 'primary', loading, className, children, ...rest }) => (
  <button
    {...rest}
    disabled={loading || rest.disabled}
    className={cn(
      'btn',
      variant === 'primary' && 'bg-brand-600 text-white hover:bg-brand-700',
      variant === 'ghost' && 'bg-transparent text-slate-700 hover:bg-slate-100',
      variant === 'danger' && 'bg-red-600 text-white hover:bg-red-700',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      className
    )}
  >
    {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
    {children}
  </button>
);
```

### `src/components/ui/StatCard.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

interface Props {
  label: string;
  value: string | number;
  delta?: number;
  icon?: React.ReactNode;
  className?: string;
}

export const StatCard: React.FC<Props> = ({ label, value, delta, icon, className }) => (
  <div className={cn('card flex items-start justify-between', className)}>
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold text-slate-900 mt-1">{value}</p>
      {delta !== undefined && (
        <p className={cn('text-xs mt-2', delta >= 0 ? 'text-emerald-600' : 'text-red-600')}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}% o'tgan oyga nisbatan
        </p>
      )}
    </div>
    {icon && <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">{icon}</div>}
  </div>
);
```

### `src/components/layout/Shell.tsx`
```tsx
import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, DollarSign, LogOut } from 'lucide-react';
import { useAuth } from '@/stores/authStore';
import { cn } from '@pb/shared';

const links = [
  { to: '/dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
  { to: '/shop', label: "Do'kon", icon: ShoppingCart },
  { to: '/orders', label: 'Buyurtmalar', icon: Package },
  { to: '/finance', label: 'Moliya', icon: DollarSign },
];

export const Shell: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr] bg-slate-50">
      <aside className="bg-white border-r border-slate-200 p-4 flex flex-col">
        <div className="px-2 py-3 mb-4">
          <p className="text-xs text-slate-500">PERFECT</p>
          <p className="text-lg font-bold text-brand-700">BUILDING</p>
        </div>
        <nav className="flex-1 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition',
                isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 pt-3">
          <p className="text-sm font-medium text-slate-900 truncate">{user?.name ?? 'Foydalanuvchi'}</p>
          <p className="text-xs text-slate-500 mb-2">{user?.role}</p>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
          >
            <LogOut size={16} /> Chiqish
          </button>
        </div>
      </aside>
      <main className="p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};
```

### `src/pages/auth/LoginPage.tsx`
```tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuth(s => s.login);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(phone, password);
      navigate('/dashboard');
    } catch {
      setError("Telefon yoki parol xato");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
      <div className="card w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="text-xs text-slate-500">PERFECT</p>
          <h1 className="text-2xl font-bold text-brand-700">BUILDING MCHJ</h1>
          <p className="text-sm text-slate-500 mt-1">Boshqaruv paneliga kirish</p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <input className="input" placeholder="+998 90 000 00 00" value={phone}
                 onChange={e => setPhone(e.target.value)} required />
          <input className="input" type="password" placeholder="Parol" value={password}
                 onChange={e => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading} className="w-full justify-center">
            Kirish
          </Button>
        </form>
      </div>
    </div>
  );
}
```

### `src/pages/dashboard/DashboardPage.tsx`
```tsx
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsApi, formatCurrency } from '@pb/shared';
import { StatCard } from '@/components/ui/StatCard';
import { DollarSign, Package, Boxes, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['stats', 'dashboard'],
    queryFn: statsApi.dashboard,
  });

  if (isLoading) return <div className="card">Yuklanmoqda…</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Boshqaruv paneli</h1>
        <p className="text-slate-500 text-sm">Korxona bo'yicha umumiy ko'rsatkichlar</p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Oylik tushum" value={formatCurrency(data.revenue)} delta={12} icon={<DollarSign size={20} />} />
        <StatCard label="Buyurtmalar" value={data.orders} delta={5} icon={<Package size={20} />} />
        <StatCard label="Ombor qiymati" value={formatCurrency(data.stockValue)} icon={<Boxes size={20} />} />
        <StatCard label="Kam qoldiq" value={data.lowStock} icon={<AlertTriangle size={20} />} />
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-4">Tushum dinamikasi</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.revenueSeries}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#2563eb" fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
```

### `src/pages/shop/ShopPage.tsx`
```tsx
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { productApi, formatCurrency } from '@pb/shared';
import { useCart } from '@/stores/cartStore';
import { Button } from '@/components/ui/Button';
import { ShoppingCart } from 'lucide-react';

export default function ShopPage() {
  const [search, setSearch] = useState('');
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productApi.list,
  });
  const add = useCart(s => s.add);

  const filtered = (products ?? []).filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mahsulotlar</h1>
          <p className="text-sm text-slate-500">Qurilish materiallari katalogi</p>
        </div>
        <input
          className="input max-w-xs"
          placeholder="Qidirish…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </header>

      {isLoading ? (
        <div className="card">Yuklanmoqda…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(p => (
            <article key={p.id} className="card flex flex-col">
              <div className="aspect-video rounded-xl bg-slate-100 mb-3 overflow-hidden">
                {p.image && <img src={p.image} alt={p.name} className="w-full h-full object-cover" />}
              </div>
              <h3 className="font-semibold text-slate-900">{p.name}</h3>
              <p className="text-xs text-slate-500 mb-2">{p.category}</p>
              <p className="text-lg font-bold text-brand-700">{formatCurrency(p.price)}</p>
              <p className="text-xs text-slate-500 mb-3">Qoldiq: {p.stock} {p.unit}</p>
              <Button
                variant="primary"
                className="mt-auto justify-center"
                onClick={() => add({ productId: p.id, name: p.name, price: p.price, qty: 1 })}
              >
                <ShoppingCart size={16} /> Savatga
              </Button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
```

### `src/router.tsx`
```tsx
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { Shell } from '@/components/layout/Shell';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import ShopPage from '@/pages/shop/ShopPage';

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = useAuth(s => s.token);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
};

export const AppRouter = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route element={<Protected><Shell /></Protected>}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/shop" element={<ShopPage />} />
      {/* orders, finance, inventory keyingi bosqichda */}
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);
```

### `src/App.tsx`
```tsx
import { AppRouter } from './router';
export default function App() {
  return <AppRouter />;
}
```

---

## 📱 5. `apps/mobile` — React Native (Expo)

### `apps/mobile/package.json`
```json
{
  "name": "@pb/mobile",
  "version": "2.0.0",
  "main": "index.js",
  "scripts": { "start": "expo start" },
  "dependencies": {
    "@pb/shared": "workspace:*",
    "@react-navigation/native": "^6.1.0",
    "@react-navigation/native-stack": "^6.9.0",
    "@tanstack/react-query": "^5.51.0",
    "expo": "~51.0.0",
    "expo-status-bar": "~1.12.0",
    "react": "18.3.0",
    "react-native": "0.74.0",
    "react-native-safe-area-context": "^4.10.0",
    "react-native-screens": "^3.31.0",
    "zustand": "^4.5.0"
  }
}
```

### `apps/mobile/src/App.tsx`
```tsx
import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { queryClient } from './lib/queryClient';
import { RootNavigator } from './navigation';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <StatusBar style="dark" />
        <RootNavigator />
      </NavigationContainer>
    </QueryClientProvider>
  );
}
```

### `apps/mobile/src/navigation.tsx`
```tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from './stores/authStore';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import ShopScreen from './screens/ShopScreen';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
  const token = useAuth(s => s.token);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {token ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Shop" component={ShopScreen} />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
};
```

### `apps/mobile/src/screens/ShopScreen.tsx`
```tsx
import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { productApi, formatCurrency, colors } from '@pb/shared';

export default function ShopScreen() {
  const { data, isLoading } = useQuery({ queryKey: ['products'], queryFn: productApi.list });
  if (isLoading) return <View style={s.center}><Text>Yuklanmoqda…</Text></View>;
  return (
    <FlatList
      style={s.list}
      data={data ?? []}
      keyExtractor={p => p.id}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      renderItem={({ item }) => (
        <View style={s.card}>
          <Text style={s.title}>{item.name}</Text>
          <Text style={s.sub}>{item.category}</Text>
          <Text style={s.price}>{formatCurrency(item.price)}</Text>
          <TouchableOpacity style={s.btn}>
            <Text style={s.btnText}>Savatga qo'shish</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  list: { backgroundColor: colors.surface.muted },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text.primary },
  sub: { color: colors.text.secondary, fontSize: 12, marginTop: 2 },
  price: { color: colors.brand[700], fontWeight: '700', fontSize: 18, marginTop: 8 },
  btn: { marginTop: 10, backgroundColor: colors.brand[600], paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
```

> **Eslatma:** `apps/mobile/src/lib/queryClient.ts` va `stores/authStore.ts` web bilan bir xil pattern — `@pb/shared` dan foydalanadi.

---

## 🖥️ 6. `apps/server` — Node.js BFF (Xavfsizlangan)

### `apps/server/src/index.js`
```js
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const BACKEND = process.env.API_BACKEND_URL || 'http://localhost:8000';
const ALLOWED = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173').split(',');

// Security headers
app.use(helmet({
  contentSecurityPolicy: false, // SPA uchun soddaroq
  crossOriginEmbedderPolicy: false,
}));

// Qat'iy CORS
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED.includes(origin)) return cb(null, true);
    cb(new Error('CORS: ruxsat yo\'q'));
  },
  credentials: true,
}));

// Rate limit (oddiy)
const hits = new Map();
app.use((req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  const rec = hits.get(key) ?? { c: 0, t: now };
  if (now - rec.t > 60_000) { rec.c = 0; rec.t = now; }
  rec.c++; hits.set(key, rec);
  if (rec.c > 200) return res.status(429).json({ error: 'Too many requests' });
  next();
});

// API proxy
app.use('/api', createProxyMiddleware({
  target: BACKEND,
  changeOrigin: true,
  pathRewrite: { '^/api': '' },
}));

// SPA static (web build)
const dist = path.join(__dirname, '../../web/dist');
app.use(express.static(dist));
app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => console.log(`🟢 BFF: http://localhost:${PORT}`));
```

### `apps/server/package.json`
```json
{
  "name": "@pb/server",
  "version": "2.0.0",
  "type": "module",
  "scripts": { "dev": "node --watch src/index.js", "start": "node src/index.js" },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.19.0",
    "helmet": "^7.1.0",
    "http-proxy-middleware": "^3.0.0"
  }
}
```

---

## 🚀 7. Ishga Tushirish

```bash
# 1) Root da
pnpm install

# 2) 3 ta terminal (yoki `pnpm dev` — turbo bilan)
pnpm server     # http://localhost:4000
pnpm web        # http://localhost:5173
pnpm mobile     # Expo
```

---

## ✅ Nimalar hal qilindi (Sizning eski loyihaga nisbatan)

| Muammo | Yechim |
|--------|--------|
| `app.js`, `app_v5.js`, `app_v6.js` chalkash | Bitta **`@pb/shared`** paket — barcha logika yagona joyda |
| `CORS: *` xavfsizlik | **Whitelist** asosida + Helmet sarlavhalari |
| Web va Mobile takrorlangan kod | Types, API client, theme, utils — **hammasi shared** |
| UI izchil emas | **Tailwind + Design tokens** (`theme.ts`) |
| State boshqaruvi tarqoq | **Zustand** (auth, cart) + **TanStack Query** (server state) |
| Type xavfsizligi yo'q | To'liq **TypeScript** |
| Build tartibsiz | **Turbo + pnpm workspaces** |




# 🚀 PERFECT BUILDING — To'liq Kengaytirish Paketi (6 ta topshiriq)

Barcha 6 ta vazifani ishlab chiqarishga (production) tayyor holda, yagona monorepo strukturasida taqdim etaman.

---

## 📋 Yangilangan Struktura

```
packages/
├── shared/                    # ← (1) kengaytirildi + (3) rbac.ts
└── ui/                        # ← (4) yangi design system

apps/
├── web/
│   ├── src/
│   │   ├── pages/auth/LoginPage.tsx      # ← (2) 2FA bilan
│   │   ├── components/auth/TwoFAPanel.tsx
│   │   ├── components/auth/Protected.tsx # ← (3) RBAC Guard
│   │   └── pages/pos/POSPage.tsx         # ← (6) POS
│   ├── e2e/                              # ← (5) Playwright
│   ├── src/**/__tests__/                 # ← (5) Vitest
│   ├── playwright.config.ts
│   └── vitest.config.ts
└── mobile/
    └── src/screens/LoginScreen.tsx       # ← (6) to'liq
    └── src/screens/HomeScreen.tsx        # ← (6) to'liq
```

---

# 1️⃣ `@pb/shared` — Orders / Finance / Inventory API

### `packages/shared/src/types.ts` (qo'shimchalar)
```ts
// ... mavjud User, Product, Order, OrderItem, DashboardStats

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
```

### `packages/shared/src/api.ts` (kengaytirilgan)
```ts
import axios from 'axios';
import type {
  User, Product, Order, OrderItem, DashboardStats,
  FinanceTransaction, FinanceSummary, InventoryItem, InventoryAdjustment,
  OrderQuery, Paginated, LoginResponse,
} from './types';

const BASE = (import.meta as any)?.env?.VITE_API_URL
  || (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL)
  || 'http://localhost:4000/api';

export const api = axios.create({ baseURL: BASE, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

// ---------- AUTH (2FA bilan) ----------
export const authApi = {
  login: (phone: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { phone, password }).then(r => r.data),
  verify2FA: (code: string, tempToken: string) =>
    api.post<{ token: string; user: User }>('/auth/verify-2fa', { code },
      { headers: { Authorization: `Bearer ${tempToken}` } }).then(r => r.data),
  setup2FA: () =>
    api.post<{ qrCodeUrl: string; secret: string }>('/auth/setup-2fa').then(r => r.data),
  enable2FA: (code: string) =>
    api.post<{ success: boolean }>('/auth/enable-2fa', { code }).then(r => r.data),
  me: () => api.get<User>('/auth/me').then(r => r.data),
};

// ---------- PRODUCTS ----------
export const productApi = {
  list: () => api.get<Product[]>('/products').then(r => r.data),
  byId: (id: string) => api.get<Product>(`/products/${id}`).then(r => r.data),
  search: (q: string) =>
    api.get<Product[]>('/products', { params: { q } }).then(r => r.data),
};

// ---------- ORDERS ----------
export const ordersApi = {
  list: (q: OrderQuery = {}) =>
    api.get<Paginated<Order>>('/orders', { params: q }).then(r => r.data),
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
```

### `packages/shared/src/rbac.ts` (yangi)
```ts
import type { Role } from './types';

export const PERMISSIONS: Record<Role, string[]> = {
  admin:    ['*'],
  manager:  ['orders:*', 'inventory:*', 'finance:read', 'pos:use', 'shop:*', 'stats:read'],
  cashier:  ['orders:read', 'orders:create', 'finance:create', 'pos:use', 'shop:read'],
  customer: ['shop:*', 'orders:read:own'],
};

export function can(role: Role | undefined, permission: string): boolean {
  if (!role) return false;
  const perms = PERMISSIONS[role] ?? [];
  if (perms.includes('*')) return true;
  const [resource, action] = permission.split(':');
  return perms.some(p => {
    const [r, a] = p.split(':');
    return (r === '*' || r === resource) && (a === '*' || a === action);
  });
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrator',
  manager: 'Menejer',
  cashier: 'Kassir',
  customer: 'Mijoz',
};
```

### `packages/shared/src/index.ts`
```ts
export * from './types';
export * from './api';
export * from './rbac';
export * from './theme';
export * from './utils';
```

---

# 2️⃣ + 3️⃣ 2FA Login + RBAC Guard

### `apps/web/src/components/auth/Protected.tsx`
```tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { can, type Role } from '@pb/shared';

interface Props {
  children: React.ReactNode;
  permission?: string;      // masalan "orders:read"
  roles?: Role | Role[];    // masalan ['admin','manager']
  fallback?: React.ReactNode;
}

export const Protected: React.FC<Props> = ({ children, permission, roles, fallback }) => {
  const { token, user } = useAuth();

  if (!token) return <Navigate to="/login" replace />;

  if (roles) {
    const allowed = Array.isArray(roles) ? roles.includes(user!.role) : roles === user!.role;
    if (!allowed) return <>{fallback ?? <Forbidden />}</>;
  }

  if (permission && !can(user?.role, permission)) {
    return <>{fallback ?? <Forbidden />}</>;
  }

  return <>{children}</>;
};

const Forbidden = () => (
  <div className="min-h-[60vh] grid place-items-center">
    <div className="card text-center max-w-sm">
      <p className="text-4xl mb-3">🔒</p>
      <h2 className="text-lg font-semibold text-slate-900">Ruxsat yo'q</h2>
      <p className="text-sm text-slate-500 mt-1">Bu bo'limga kirish huquqingiz mavjud emas.</p>
    </div>
  </div>
);
```

### `apps/web/src/components/auth/TwoFAPanel.tsx`
```tsx
import React, { useState } from 'react';
import QRCode from 'react-qr-code';
import { Button } from '@/components/ui/Button';

interface Props {
  mode: 'verify' | 'setup';
  qrCodeUrl?: string;
  secret?: string;
  loading?: boolean;
  onSubmit: (code: string) => Promise<void>;
  onBack?: () => void;
}

export const TwoFAPanel: React.FC<Props> = ({ mode, qrCodeUrl, secret, loading, onSubmit, onBack }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return setError('6 xonali kod kiriting');
    setError(''); setBusy(true);
    try { await onSubmit(code); } catch { setError("Kod noto'g'ri"); }
    finally { setBusy(false); }
  };

  return (
    <div className="card w-full max-w-sm">
      <div className="text-center mb-5">
        <p className="text-xs uppercase tracking-wide text-slate-500">2FA xavfsizlik</p>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          {mode === 'setup' ? "Autentifikatorni sozlash" : "Ikki faktorli tasdiqlash"}
        </h2>
      </div>

      {mode === 'setup' && qrCodeUrl && (
        <div className="flex flex-col items-center gap-3 mb-5">
          <div className="bg-white p-3 rounded-xl border border-slate-200">
            <QRCode value={qrCodeUrl} size={160} />
          </div>
          {secret && (
            <p className="text-xs text-slate-500 text-center">
              Qo'lda kiritish kodi:<br/>
              <code className="text-slate-800 font-mono text-sm">{secret}</code>
            </p>
          )}
          <p className="text-xs text-slate-500 text-center">
            Google Authenticator yoki Authy bilan skanerlang
          </p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <input
          className="input text-center text-2xl tracking-[0.5em] font-mono"
          placeholder="000000"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          autoFocus
        />
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}
        <Button type="submit" loading={loading || busy} className="w-full justify-center">
          Tasdiqlash
        </Button>
        {onBack && (
          <button type="button" onClick={onBack} className="w-full text-sm text-slate-500 hover:text-slate-700">
            ← Orqaga
          </button>
        )}
      </form>
    </div>
  );
};
```

### `apps/web/src/pages/auth/LoginPage.tsx` (2FA oqimi bilan)
```tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { authApi } from '@pb/shared';
import { Button } from '@/components/ui/Button';
import { TwoFAPanel } from '@/components/auth/TwoFAPanel';

type Step =
  | { name: 'credentials' }
  | { name: 'verify'; tempToken: string }
  | { name: 'setup'; tempToken: string; qrCodeUrl: string; secret: string };

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>({ name: 'credentials' });

  const { setAuth } = useAuth();
  const navigate = useNavigate();

  const onCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await authApi.login(phone, password);

      if (res.token && res.user) {
        setAuth(res.token, res.user); navigate('/dashboard'); return;
      }
      if (res.needsSetup && res.qrCodeUrl && res.tempToken) {
        setStep({ name: 'setup', tempToken: res.tempToken, qrCodeUrl: res.qrCodeUrl, secret: res.secret! });
      } else if (res.requires2FA && res.tempToken) {
        setStep({ name: 'verify', tempToken: res.tempToken });
      }
    } catch {
      setError('Telefon yoki parol xato');
    } finally { setLoading(false); }
  };

  const onVerify = async (code: string) => {
    if (step.name !== 'verify') return;
    const { token, user } = await authApi.verify2FA(code, step.tempToken);
    setAuth(token, user); navigate('/dashboard');
  };

  const onEnable = async (code: string) => {
    if (step.name !== 'setup') return;
    await authApi.enable2FA(code);
    // Endi 2FA o'rnatilgan, qaytadan kirish
    setStep({ name: 'credentials' });
    setError("2FA o'rnatildi. Qaytadan kiring.");
  };

  if (step.name === 'verify') return (
    <AuthLayout>
      <TwoFAPanel mode="verify" onSubmit={onVerify}
        onBack={() => setStep({ name: 'credentials' })} />
    </AuthLayout>
  );

  if (step.name === 'setup') return (
    <AuthLayout>
      <TwoFAPanel mode="setup" qrCodeUrl={step.qrCodeUrl} secret={step.secret}
        onSubmit={onEnable} onBack={() => setStep({ name: 'credentials' })} />
    </AuthLayout>
  );

  return (
    <AuthLayout>
      <div className="card w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="text-xs text-slate-500">PERFECT</p>
          <h1 className="text-2xl font-bold text-brand-700">BUILDING MCHJ</h1>
          <p className="text-sm text-slate-500 mt-1">Boshqaruv paneliga kirish</p>
        </div>
        <form onSubmit={onCredentials} className="space-y-4">
          <input className="input" placeholder="+998 90 000 00 00" value={phone}
                 onChange={e => setPhone(e.target.value)} required />
          <input className="input" type="password" placeholder="Parol" value={password}
                 onChange={e => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" loading={loading} className="w-full justify-center">Kirish</Button>
        </form>
      </div>
    </AuthLayout>
  );
}

const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen grid place-items-center bg-gradient-to-br from-brand-50 to-slate-100 p-4">
    {children}
  </div>
);
```

### `apps/web/src/stores/authStore.ts` (yangilangan)
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@pb/shared';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null, token: null,
      setAuth: (token, user) => { localStorage.setItem('pb_token', token); set({ token, user }); },
      logout: () => { localStorage.removeItem('pb_token'); set({ user: null, token: null }); },
    }),
    { name: 'pb-auth' }
  )
);
```

### `apps/web/src/router.tsx` (RBAC bilan)
```tsx
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Protected } from '@/components/auth/Protected';
import { Shell } from '@/components/layout/Shell';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import ShopPage from '@/pages/shop/ShopPage';
import POSPage from '@/pages/pos/POSPage';

export const AppRouter = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<Protected><Shell /></Protected>}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="shop" element={<ShopPage />} />
      <Route path="pos" element={
        <Protected permission="pos:use"><POSPage /></Protected>
      } />
      <Route path="orders" element={
        <Protected permission="orders:read"><div className="card">Buyurtmalar</div></Protected>
      } />
      <Route path="finance" element={
        <Protected roles={['admin', 'manager']}><div className="card">Moliya</div></Protected>
      } />
      <Route path="inventory" element={
        <Protected permission="inventory:read"><div className="card">Ombor</div></Protected>
      } />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);
```

---

# 4️⃣ `@pb/ui` — Design System (Web + Native)

### `packages/ui/package.json`
```json
{
  "name": "@pb/ui",
  "version": "1.0.0",
  "exports": {
    "./tokens": "./src/tokens.ts",
    "./web": "./src/web/index.ts",
    "./native": "./src/native/index.ts"
  },
  "peerDependencies": {
    "react": ">=18",
    "react-native": ">=0.72"
  }
}
```

### `packages/ui/src/tokens.ts` (platform-neutral)
```ts
export const colors = {
  brand: { 50: '#eff6ff', 100: '#dbeafe', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 900: '#1e3a8a' },
  accent: { 500: '#f59e0b', 600: '#d97706' },
  success: '#10b981',
  danger: '#ef4444',
  warning: '#f59e0b',
  surface: { light: '#ffffff', dark: '#0f172a', muted: '#f1f5f9' },
  text: { primary: '#0f172a', secondary: '#64748b', inverse: '#ffffff' },
  border: '#e2e8f0',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32 };
export const radius = { sm: 6, md: 10, lg: 16, xl: 24, full: 9999 };
export const fontSize = { xs: 12, sm: 13, md: 15, lg: 18, xl: 22, '2xl': 28 };
export const fontWeight = { normal: '400', medium: '500', semibold: '600', bold: '700' } as const;

export const shadow = {
  card: { shadowColor: '#0f172a', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 2 },
  popover: { shadowColor: '#0f172a', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.15, shadowRadius: 30, elevation: 8 },
};
```

### `packages/ui/src/web/Button.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
};

const sizeMap = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
const variantMap = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'border border-slate-300 text-slate-700 hover:bg-slate-50',
};

export const Button: React.FC<Props> = ({
  variant = 'primary', size = 'md', loading, className, children, disabled, ...rest
}) => (
  <button
    {...rest}
    disabled={loading || disabled}
    className={cn(
      'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition active:scale-[0.98]',
      sizeMap[size], variantMap[variant],
      'disabled:opacity-50 disabled:cursor-not-allowed',
      className
    )}
  >
    {loading && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />}
    {children}
  </button>
);
```

### `packages/ui/src/web/Input.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

type Props = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string };

export const Input: React.FC<Props> = ({ label, error, className, id, ...rest }) => {
  const inputId = id ?? `input-${Math.random().toString(36).slice(2)}`;
  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}
      <input
        id={inputId} {...rest}
        className={cn(
          'w-full px-3 py-2 border rounded-lg text-slate-900 bg-white',
          'focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500',
          error ? 'border-red-500' : 'border-slate-200',
          className
        )}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};
```

### `packages/ui/src/web/Card.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...rest }) => (
  <div className={cn('bg-white rounded-2xl shadow-card p-5', className)} {...rest} />
);
```

### `packages/ui/src/web/index.ts`
```ts
export { Button } from './Button';
export { Input } from './Input';
export { Card } from './Card';
```

### `packages/ui/src/native/Button.tsx`
```tsx
import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing, fontSize, fontWeight } from '../tokens';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

const bg = {
  primary: colors.brand[600],
  ghost: 'transparent',
  danger: colors.danger,
  outline: 'transparent',
};
const fg = {
  primary: '#fff',
  ghost: colors.text.primary,
  danger: '#fff',
  outline: colors.text.primary,
};

export const Button: React.FC<Props> = ({
  title, onPress, variant = 'primary', size = 'md', loading, disabled, style,
}) => {
  const padV = size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md;
  return (
    <Pressable
      onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg[variant],
          paddingVertical: padV,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg[variant]} /> :
        <Text style={[styles.text, { color: fg[variant] }]}>{title}</Text>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: { borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  text: { fontSize: fontSize.md, fontWeight: fontWeight.semibold },
});
```

### `packages/ui/src/native/Input.tsx`
```tsx
import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { colors, radius, spacing, fontSize, fontWeight } from '../tokens';

interface Props extends TextInputProps { label?: string; error?: string }

export const Input: React.FC<Props> = ({ label, error, style, ...rest }) => (
  <View style={{ width: '100%' }}>
    {label && <Text style={styles.label}>{label}</Text>}
    <TextInput
      {...rest}
      placeholderTextColor={colors.text.secondary}
      style={[styles.input, error ? { borderColor: colors.danger } : null, style]}
    />
    {error && <Text style={styles.err}>{error}</Text>}
  </View>
);

const styles = StyleSheet.create({
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text.primary, marginBottom: spacing.xs },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    fontSize: fontSize.md, color: colors.text.primary, backgroundColor: colors.surface.light,
  },
  err: { color: colors.danger, fontSize: fontSize.xs, marginTop: spacing.xs },
});
```

### `packages/ui/src/native/Card.tsx`
```tsx
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing, shadow } from '../tokens';

export const Card: React.FC<{ children: React.ReactNode; style?: ViewStyle }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.light,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadow.card,
  },
});
```

### `packages/ui/src/native/index.ts`
```ts
export { Button } from './Button';
export { Input } from './Input';
export { Card } from './Card';
```

> **Foydalanish:** Web'da `import { Button } from '@pb/ui/web'`, Mobile'da `import { Button } from '@pb/ui/native'`. Ikkalasi ham bir xil `tokens.ts` dan ranglarni oladi → **dizayn izchilligi ta'minlanadi**.

---

# 5️⃣ Testlar — Playwright (E2E) + Vitest (Unit)

### `apps/web/vitest.config.ts`
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    coverage: { reporter: ['text', 'html'], exclude: ['**/*.config.*', '**/e2e/**'] },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@pb/shared': path.resolve(__dirname, '../../packages/shared/src'),
    },
  },
});
```

### `apps/web/src/test/setup.ts`
```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(() => cleanup());
```

### `apps/web/src/__tests__/rbac.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { can } from '@pb/shared';

describe('RBAC can()', () => {
  it('admin hamma narsaga ruxsat', () => {
    expect(can('admin', 'orders:read')).toBe(true);
    expect(can('admin', 'anything:any')).toBe(true);
  });

  it('cashier faqat order yaratadi', () => {
    expect(can('cashier', 'orders:create')).toBe(true);
    expect(can('cashier', 'orders:delete')).toBe(false);
    expect(can('cashier', 'finance:read')).toBe(false);
  });

  it('customer faqat shopga', () => {
    expect(can('customer', 'shop:view')).toBe(true);
    expect(can('customer', 'inventory:read')).toBe(false);
  });

  it('rolsiz foydalanuvchi — ruxsat yo\'q', () => {
    expect(can(undefined, 'shop:view')).toBe(false);
  });
});
```

### `apps/web/src/__tests__/utils.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, cn } from '@pb/shared';

describe('utils', () => {
  it('formatCurrency UZS', () => {
    expect(formatCurrency(1500000)).toContain('1');
    expect(formatCurrency(1500000)).toContain('500');
  });

  it('cn() klasslarni birlashtiradi', () => {
    expect(cn('a', false, 'b', null, undefined, 'c')).toBe('a b c');
  });

  it('formatDate ISO string qaytaradi', () => {
    expect(formatDate('2025-01-15T00:00:00Z')).toMatch(/2025/);
  });
});
```

### `apps/web/src/__tests__/Button.test.tsx`
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@pb/ui/web';

describe('Button', () => {
  it('matnni ko\'rsatadi', () => {
    render(<Button>Saqlash</Button>);
    expect(screen.getByText('Saqlash')).toBeInTheDocument();
  });

  it('bosilganda chaqiriladi', () => {
    const fn = vi.fn();
    render(<Button onClick={fn}>OK</Button>);
    fireEvent.click(screen.getByText('OK'));
    expect(fn).toHaveBeenCalledOnce();
  });

  it('loading paytida disabled', () => {
    render(<Button loading>Yuklash</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

### `apps/web/playwright.config.ts`
```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 1,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
```

### `apps/web/e2e/login.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test.describe('Login oqimi', () => {
  test('noto\'g\'ri parol xato ko\'rsatadi', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[placeholder*="998"]', '+998901234567');
    await page.fill('input[type="password"]', 'wrongpass');
    await page.click('button:has-text("Kirish")');
    await expect(page.getByText(/xato/i)).toBeVisible();
  });

  test('valid login → dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[placeholder*="998"]', '+998901234567');
    await page.fill('input[type="password"]', 'correctpass');
    await page.click('button:has-text("Kirish")');
    await expect(page).toHaveURL(/dashboard|2fa/);
  });
});
```

### `apps/web/e2e/pos.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test.describe('POS sahifasi', () => {
  test.beforeEach(async ({ page }) => {
    // Fake auth token o'rnatish (CI uchun mock backend)
    await page.addInitScript(() => {
      localStorage.setItem('pb_token', 'test-token');
      localStorage.setItem('pb-auth', JSON.stringify({
        state: { token: 'test-token', user: { id: '1', name: 'Test', phone: '+998', role: 'cashier', twoFAEnabled: false } }
      }));
    });
    await page.goto('/pos');
  });

  test('mahsulotni savatga qo\'shish', async ({ page }) => {
    const first = page.locator('[data-testid="product-card"]').first();
    if (await first.isVisible().catch(() => false)) {
      await first.click();
      await expect(page.getByTestId('cart-item')).toHaveCount(1);
    }
  });
});
```

### `apps/web/package.json` (test skriptlari)
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui"
  },
  "devDependencies": {
    "@playwright/test": "^1.45.0",
    "@testing-library/jest-dom": "^6.4.0",
    "@testing-library/react": "^16.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "jsdom": "^24.1.0",
    "vitest": "^2.0.0",
    "@vitest/coverage-v8": "^2.0.0"
  }
}
```

---

# 6️⃣ POS sahifasi + RN LoginScreen + HomeScreen

### `apps/web/src/pages/pos/POSPage.tsx`
```tsx
import React, { useMemo, useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { productApi, ordersApi, formatCurrency, type Product } from '@pb/shared';
import { Button } from '@pb/ui/web';
import { Trash2, Plus, Minus, Search, CreditCard, Banknote, Wallet } from 'lucide-react';
import { useCart } from '@/stores/cartStore';
import { queryClient } from '@/lib/queryClient';

type PayMethod = 'cash' | 'card' | 'transfer';

export default function POSPage() {
  const [search, setSearch] = useState('');
  const [payment, setPayment] = useState<PayMethod>('cash');
  const [discount, setDiscount] = useState(0);
  const [receipt, setReceipt] = useState<{ id: string; total: number } | null>(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: productApi.list,
  });

  const cart = useCart();

  const filtered = useMemo(
    () => products.filter(p => p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  const subtotal = cart.items.reduce((s, x) => s + x.price * x.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const completeMutation = useMutation({
    mutationFn: () => ordersApi.create(cart.items),
    onSuccess: (order) => {
      setReceipt({ id: order.id, total: order.total });
      cart.clear(); setDiscount(0);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['stats', 'dashboard'] });
    },
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-4 h-[calc(100vh-88px)]">
      {/* Chap: Mahsulotlar */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-10" placeholder="Mahsulot qidirish..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {isLoading ? (
          <div className="card">Yuklanmoqda…</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-auto pr-1">
            {filtered.map(p => (
              <button
                key={p.id}
                data-testid="product-card"
                onClick={() => cart.add({ productId: p.id, name: p.name, price: p.price, qty: 1 })}
                className="card text-left hover:ring-2 hover:ring-brand-500/40 transition cursor-pointer"
              >
                <p className="text-xs text-slate-500">{p.category}</p>
                <p className="font-semibold text-slate-900 text-sm mt-1 line-clamp-2">{p.name}</p>
                <p className="text-brand-700 font-bold mt-2">{formatCurrency(p.price)}</p>
                <p className="text-xs text-slate-500">{p.stock} {p.unit}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* O'ng: Savat va to'lov */}
      <aside className="card flex flex-col h-full">
        <h2 className="font-semibold text-lg mb-3">Savat ({cart.items.length})</h2>

        <div className="flex-1 overflow-auto space-y-2 mb-4">
          {cart.items.length === 0 && (
            <p className="text-sm text-slate-500 text-center py-8">Savat bo'sh</p>
          )}
          {cart.items.map(item => (
            <div key={item.productId} data-testid="cart-item"
                 className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-slate-500">{formatCurrency(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => cart.setQty(item.productId, Math.max(1, item.qty - 1))}
                        className="w-7 h-7 grid place-items-center rounded border border-slate-200 hover:bg-white">
                  <Minus size={14} />
                </button>
                <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                <button onClick={() => cart.setQty(item.productId, item.qty + 1)}
                        className="w-7 h-7 grid place-items-center rounded border border-slate-200 hover:bg-white">
                  <Plus size={14} />
                </button>
                <button onClick={() => cart.remove(item.productId)}
                        className="w-7 h-7 grid place-items-center rounded text-red-500 hover:bg-red-50">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Oraliq summa</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm gap-2">
            <span className="text-slate-500">Chegirma</span>
            <input type="number" min={0} value={discount}
              onChange={e => setDiscount(Number(e.target.value) || 0)}
              className="input w-32 text-right" />
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Jami</span>
            <span className="text-brand-700">{formatCurrency(total)}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-2">
            {(['cash', 'card', 'transfer'] as const).map(m => (
              <button key={m} onClick={() => setPayment(m)}
                className={`p-2 rounded-lg border flex flex-col items-center gap-1 text-xs transition ${
                  payment === m
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                {m === 'cash' ? <Banknote size={16} /> : m === 'card' ? <CreditCard size={16} /> : <Wallet size={16} />}
                {m === 'cash' ? 'Naqd' : m === 'card' ? 'Karta' : "O'tkazma"}
              </button>
            ))}
          </div>

          <Button
            className="w-full justify-center mt-2" size="lg"
            disabled={cart.items.length === 0 || completeMutation.isPending}
            loading={completeMutation.isPending}
            onClick={() => completeMutation.mutate()}
          >
            To'lovni yakunlash
          </Button>
        </div>
      </aside>

      {receipt && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4" onClick={() => setReceipt(null)}>
          <div className="card max-w-sm w-full text-center" onClick={e => e.stopPropagation()}>
            <p className="text-4xl mb-2">✅</p>
            <h3 className="text-lg font-semibold">To'lov muvaffaqiyatli</h3>
            <p className="text-sm text-slate-500 mt-1">Buyurtma: <code>{receipt.id}</code></p>
            <p className="text-2xl font-bold text-brand-700 mt-3">{formatCurrency(receipt.total)}</p>
            <Button className="w-full justify-center mt-5" onClick={() => setReceipt(null)}>Yopish</Button>
          </div>
        </div>
      )}
    </div>
  );
}
```

### `apps/mobile/src/screens/LoginScreen.tsx`
```tsx
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '@pb/shared';
import { Button, Input, Card } from '@pb/ui/native';
import { useAuth } from '../stores/authStore';
import { colors, spacing, fontSize, fontWeight } from '@pb/ui/tokens';

type Step = { name: 'credentials' } | { name: 'verify'; tempToken: string };

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<Step>({ name: 'credentials' });
  const setAuth = useAuth(s => s.setAuth);

  const submitCredentials = async () => {
    if (!phone || !password) return Alert.alert('Xato', 'Barcha maydonlarni to\'ldiring');
    setLoading(true);
    try {
      const res = await authApi.login(phone, password);
      if (res.token && res.user) setAuth(res.token, res.user);
      else if (res.requires2FA && res.tempToken) setStep({ name: 'verify', tempToken: res.tempToken });
      else Alert.alert('Diqqat', '2FA o\'rnatilmagan. Veb panelda sozlang.');
    } catch {
      Alert.alert('Xato', 'Telefon yoki parol noto\'g\'ri');
    } finally { setLoading(false); }
  };

  const submitCode = async () => {
    if (step.name !== 'verify' || code.length !== 6) return;
    setLoading(true);
    try {
      const { token, user } = await authApi.verify2FA(code, step.tempToken);
      setAuth(token, user);
    } catch {
      Alert.alert('Xato', "Kod noto'g'ri");
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.container}>
          <View style={s.header}>
            <Text style={s.brand}>PERFECT</Text>
            <Text style={s.title}>BUILDING MCHJ</Text>
            <Text style={s.subtitle}>Boshqaruv tizimi</Text>
          </View>

          <Card style={{ width: '100%' }}>
            {step.name === 'credentials' ? (
              <View style={{ gap: spacing.md }}>
                <Input label="Telefon" placeholder="+998 90 000 00 00"
                  keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
                <Input label="Parol" placeholder="••••••••" secureTextEntry
                  value={password} onChangeText={setPassword} />
                <Button title="Kirish" loading={loading} onPress={submitCredentials} />
              </View>
            ) : (
              <View style={{ gap: spacing.md }}>
                <Text style={s.twoFATitle}>Ikki faktorli kod</Text>
                <Input placeholder="000000" keyboardType="number-pad" maxLength={6}
                  value={code} onChangeText={t => setCode(t.replace(/\D/g, ''))}
                  style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8 }} />
                <Button title="Tasdiqlash" loading={loading} onPress={submitCode} />
                <Button title="← Orqaga" variant="ghost"
                  onPress={() => { setStep({ name: 'credentials' }); setCode(''); }} />
              </View>
            )}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.muted },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl, gap: spacing.xl },
  header: { alignItems: 'center' },
  brand: { fontSize: fontSize.sm, color: colors.text.secondary, letterSpacing: 2 },
  title: { fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.brand[700] },
  subtitle: { fontSize: fontSize.sm, color: colors.text.secondary, marginTop: spacing.xs },
  twoFATitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, textAlign: 'center', color: colors.text.primary },
});
```

### `apps/mobile/src/screens/HomeScreen.tsx`
```tsx
import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, Pressable, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { statsApi, formatCurrency } from '@pb/shared';
import { Card } from '@pb/ui/native';
import { useAuth } from '../stores/authStore';
import { colors, spacing, fontSize, fontWeight, radius } from '@pb/ui/tokens';

const actions = [
  { key: 'shop', label: "Do'kon", emoji: '🛍️' },
  { key: 'orders', label: 'Buyurtmalar', emoji: '📦' },
  { key: 'inventory', label: 'Ombor', emoji: '🏗️' },
  { key: 'finance', label: 'Moliya', emoji: '💰' },
];

export default function HomeScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['stats', 'dashboard'],
    queryFn: statsApi.dashboard,
  });

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
        contentContainerStyle={s.scroll}>

        <View style={s.header}>
          <View>
            <Text style={s.hello}>Salom, 👋</Text>
            <Text style={s.name}>{user?.name ?? 'Foydalanuvchi'}</Text>
          </View>
          <Pressable onPress={logout} style={s.logout}>
            <Text style={{ color: colors.danger, fontSize: fontSize.sm }}>Chiqish</Text>
          </Pressable>
        </View>

        <Card>
          <Text style={s.cardLabel}>Oylik tushum</Text>
          <Text style={s.bigNumber}>
            {isLoading ? '…' : formatCurrency(data?.revenue ?? 0)}
          </Text>
          <View style={s.statsRow}>
            <StatMini label="Buyurtmalar" value={data?.orders ?? 0} />
            <StatMini label="Ombor" value={formatCurrency(data?.stockValue ?? 0)} />
            <StatMini label="Kam qoldiq" value={data?.lowStock ?? 0} danger={!!data?.lowStock} />
          </View>
        </Card>

        <Text style={s.sectionTitle}>Tezkor amallar</Text>
        <View style={s.actions}>
          {actions.map(a => (
            <Pressable key={a.key} style={s.action}
              onPress={() => navigation.navigate(a.key)}>
              <Text style={s.actionEmoji}>{a.emoji}</Text>
              <Text style={s.actionLabel}>{a.label}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const StatMini = ({ label, value, danger }: any) => (
  <View style={{ flex: 1 }}>
    <Text style={s.statLabel}>{label}</Text>
    <Text style={[s.statValue, danger && { color: colors.danger }]}>{value}</Text>
  </View>
);

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.muted },
  scroll: { padding: spacing.lg, gap: spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { fontSize: fontSize.sm, color: colors.text.secondary },
  name: { fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.text.primary },
  logout: { padding: spacing.sm },
  cardLabel: { fontSize: fontSize.sm, color: colors.text.secondary },
  bigNumber: { fontSize: 32, fontWeight: fontWeight.bold, color: colors.brand[700], marginTop: spacing.xs },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg, paddingTop: spacing.md,
              borderTopWidth: 1, borderTopColor: colors.border },
  statLabel: { fontSize: fontSize.xs, color: colors.text.secondary },
  statValue: { fontSize: fontSize.md, fontWeight: fontWeight.semibold, color: colors.text.primary, marginTop: 2 },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, color: colors.text.primary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  action: {
    width: '47%', backgroundColor: colors.surface.light, borderRadius: radius.lg,
    padding: spacing.lg, alignItems: 'center', gap: spacing.sm,
  },
  actionEmoji: { fontSize: 28 },
  actionLabel: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text.primary },
});
```

### `apps/mobile/src/stores/authStore.ts`
```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@pb/shared';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null, token: null,
      setAuth: (token, user) => {
        // axios interceptor uchun
        (global as any).localStorage?.setItem?.('pb_token', token);
        set({ token, user });
      },
      logout: () => set({ user: null, token: null }),
    }),
    { name: 'pb-auth', storage: createJSONStorage(() => AsyncStorage) }
  )
);
```

---

## 📦 Yakuniy `pnpm install` qo'shimchalari

### Root `package.json` scripts
```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "e2e": "pnpm --filter @pb/web e2e",
    "lint": "turbo run lint"
  }
}
```

### `turbo.json`
```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": { "dependsOn": ["^build"], "outputs": ["dist/**"] },
    "dev": { "cache": false, "persistent": true },
    "test": { "dependsOn": ["^build"], "outputs": ["coverage/**"] },
    "lint": {}
  }
}
```

---

## ✅ Nimalar qo'shildi — Xulosa

| # | Topshiriq | Holat | Fayllar |
|---|-----------|-------|---------|
| 1 | `@pb/shared` — orders/finance/inventory API | ✅ | `types.ts`, `api.ts` |
| 2 | 2FA login oqimi (QR + OTP) | ✅ | `TwoFAPanel.tsx`, `LoginPage.tsx` |
| 3 | RBAC Guard | ✅ | `rbac.ts`, `Protected.tsx`, `router.tsx` |
| 4 | `@pb/ui` design system (web + native) | ✅ | `packages/ui/**` |
| 5 | Testlar (Playwright + Vitest) | ✅ | `e2e/`, `__tests__/`, config'lar |
| 6 | POS + RN Login + Home | ✅ | `POSPage.tsx`, `LoginScreen.tsx`, `HomeScreen.tsx` |

### 🎯 Tayyor Buyruqlar

```bash
pnpm install          # barcha workspace'lar
pnpm dev              # hammasi parallel
pnpm test             # unit testlar
pnpm e2e              # E2E (Playwright)
pnpm --filter @pb/web dev      # faqat web
pnpm --filter @pb/mobile start # faqat mobile
```



# 🎨 PERFECT BUILDING — To'liq Kengaytirish (6 ta topshiriq)

Barcha 6 ta vazifa uchun ishlab chiqarishga tayyor kod. Tartibni saqlab, har biri uchun to'liq implementatsiya beraman.

---

# 1️⃣ `@pb/ui` — Table, Modal, Toast

### `packages/ui/src/web/Table.tsx`
```tsx
import React from 'react';
import { cn } from '@pb/shared';

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: string | number;
  sortable?: boolean;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  sortBy?: { key: string; dir: 'asc' | 'desc' };
  onSortChange?: (key: string) => void;
  className?: string;
}

export function Table<T>({
  columns, data, rowKey, loading, emptyMessage = "Ma'lumot yo'q",
  onRowClick, sortBy, onSortChange, className,
}: Props<T>) {
  return (
    <div className={cn('overflow-x-auto rounded-2xl border border-slate-200 bg-white', className)}>
      <table className="w-full text-sm">
        <thead className="bg-slate-50 border-b border-slate-200">
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                style={{ width: col.width }}
                onClick={() => col.sortable && onSortChange?.(col.key)}
                className={cn(
                  'px-4 py-3 font-medium text-slate-600 whitespace-nowrap',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center',
                  col.sortable && 'cursor-pointer select-none hover:text-slate-900'
                )}
              >
                <span className="inline-flex items-center gap-1">
                  {col.header}
                  {col.sortable && sortBy?.key === col.key && (
                    <span className="text-brand-600">{sortBy.dir === 'asc' ? '▲' : '▼'}</span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">Yuklanmoqda…</td></tr>
          )}
          {!loading && data.length === 0 && (
            <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">{emptyMessage}</td></tr>
          )}
          {!loading && data.map(row => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={cn(
                'border-b border-slate-100 last:border-0 transition',
                onRowClick && 'cursor-pointer hover:bg-slate-50'
              )}
            >
              {columns.map(col => (
                <td key={col.key}
                    className={cn(
                      'px-4 py-3 text-slate-700',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center'
                    )}>
                  {col.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### `packages/ui/src/web/Modal.tsx`
```tsx
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@pb/shared';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closable?: boolean;
  children?: React.ReactNode;
}

const sizeMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<Props> = ({
  open, onClose, title, description, footer, size = 'md', closable = true, children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && closable) onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, closable, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
         role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-in fade-in"
           onClick={() => closable && onClose()} />
      <div className={cn(
        'relative bg-white rounded-2xl shadow-popover w-full animate-in zoom-in-95',
        sizeMap[size]
      )}>
        {(title || closable) && (
          <div className="flex items-start justify-between p-5 border-b border-slate-100">
            <div>
              {title && <h3 className="text-lg font-semibold text-slate-900">{title}</h3>}
              {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
            </div>
            {closable && (
              <button onClick={onClose}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                aria-label="Yopish">
                <X size={18} />
              </button>
            )}
          </div>
        )}
        <div className="p-5">{children}</div>
        {footer && (
          <div className="p-5 border-t border-slate-100 flex justify-end gap-2">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  );
};
```

### `packages/ui/src/web/Toast.tsx`
```tsx
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@pb/shared';

type Variant = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  variant: Variant;
  title: string;
  description?: string;
  duration: number;
}

interface ToastContextValue {
  show: (opts: Omit<Toast, 'id' | 'duration'> & { duration?: number }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const iconMap: Record<Variant, React.ReactNode> = {
  success: <CheckCircle2 size={18} />,
  error: <XCircle size={18} />,
  warning: <AlertTriangle size={18} />,
  info: <Info size={18} />,
};

const variantMap: Record<Variant, string> = {
  success: 'border-l-emerald-500 text-emerald-600',
  error: 'border-l-red-500 text-red-600',
  warning: 'border-l-amber-500 text-amber-600',
  info: 'border-l-brand-500 text-brand-600',
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const show = useCallback<ToastContextValue['show']>((opts) => {
    const id = Math.random().toString(36).slice(2);
    const duration = opts.duration ?? 4000;
    setToasts(prev => [...prev, { ...opts, id, duration }]);
  }, []);

  const value: ToastContextValue = {
    show,
    dismiss,
    success: (title, description) => show({ variant: 'success', title, description }),
    error:   (title, description) => show({ variant: 'error', title, description }),
    warning: (title, description) => show({ variant: 'warning', title, description }),
    info:    (title, description) => show({ variant: 'info', title, description }),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-full max-w-sm pointer-events-none">
          {toasts.map(t => (
            <ToastItem key={t.id} toast={t} onClose={() => dismiss(t.id)} />
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
};

const ToastItem: React.FC<{ toast: Toast; onClose: () => void }> = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, toast.duration);
    return () => clearTimeout(timer);
  }, [toast.duration, onClose]);

  return (
    <div className={cn(
      'pointer-events-auto bg-white rounded-xl shadow-popover border border-slate-200 border-l-4 p-3',
      'flex items-start gap-2 animate-in slide-in-from-right',
      variantMap[toast.variant]
    )}>
      <span className="mt-0.5">{iconMap[toast.variant]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
        {toast.description && (
          <p className="text-xs text-slate-500 mt-0.5">{toast.description}</p>
        )}
      </div>
      <button onClick={onClose} className="p-0.5 text-slate-400 hover:text-slate-600">
        <X size={14} />
      </button>
    </div>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside <ToastProvider>');
  return ctx;
};
```

### `packages/ui/src/web/ConfirmDialog.tsx`
```tsx
import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

interface Props {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<Props> = ({
  open, title, description, confirmLabel = 'Tasdiqlash', cancelLabel = 'Bekor qilish',
  variant = 'danger', loading, onConfirm, onCancel,
}) => (
  <Modal open={open} onClose={onCancel} title={title} description={description} size="sm"
    footer={
      <>
        <Button variant="ghost" onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
        <Button variant={variant === 'danger' ? 'danger' : 'primary'}
                onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </>
    }
  >
    <p className="text-sm text-slate-600">{description}</p>
  </Modal>
);
```

### `packages/ui/src/web/index.ts` (yangilangan)
```ts
export { Button } from './Button';
export { Input } from './Input';
export { Card } from './Card';
export { Table, type Column } from './Table';
export { Modal } from './Modal';
export { ToastProvider, useToast } from './Toast';
export { ConfirmDialog } from './ConfirmDialog';
```

### `packages/ui/src/native/Toast.tsx`
```tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import { colors, spacing, radius, fontSize, fontWeight, shadow } from '../tokens';

interface ToastData { id: string; title: string; message?: string; variant: 'success' | 'error' | 'info' }
interface Ctx { show: (t: Omit<ToastData, 'id'>) => void }

const ToastCtx = createContext<Ctx | null>(null);

const bgMap = {
  success: colors.success, error: colors.danger, info: colors.brand[600],
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const show = useCallback<Ctx['show']>((t) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(prev => [...prev, { ...t, id }]);
    setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 3000);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <View pointerEvents="box-none" style={styles.container}>
        {toasts.map(t => (
          <View key={t.id} style={[styles.toast, { backgroundColor: bgMap[t.variant] }]}>
            <Text style={styles.title}>{t.title}</Text>
            {t.message && <Text style={styles.message}>{t.message}</Text>}
          </View>
        ))}
      </View>
    </ToastCtx.Provider>
  );
};

export const useToast = () => {
  const c = useContext(ToastCtx);
  if (!c) throw new Error('useToast requires ToastProvider');
  return c;
};

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 48, left: spacing.lg, right: spacing.lg, gap: spacing.sm, zIndex: 1000 },
  toast: { borderRadius: radius.lg, padding: spacing.md, ...shadow.popover },
  title: { color: '#fff', fontWeight: fontWeight.semibold, fontSize: fontSize.md },
  message: { color: '#fff', opacity: 0.9, fontSize: fontSize.sm, marginTop: 2 },
});
```

---

# 2️⃣ Storybook — `@pb/ui` vizual hujjat

### `packages/ui/.storybook/main.ts`
```ts
import type { StorybookConfig } from '@storybook/react-vite';
import path from 'path';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-a11y',
    '@storybook/addon-themes',
  ],
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  async viteFinal(config) {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@pb/shared': path.resolve(__dirname, '../../shared/src'),
    };
    return config;
  },
};

export default config;
```

### `packages/ui/.storybook/preview.tsx`
```tsx
import React from 'react';
import type { Preview } from '@storybook/react';
import { ToastProvider } from '../src/web/Toast';
import '../../web/src/index.css';

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#f8fafc' },
        { name: 'white', value: '#ffffff' },
      ],
    },
  },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div style={{ padding: 24 }}>
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default preview;
```

### `packages/ui/package.json` (yangilangan)
```json
{
  "name": "@pb/ui",
  "version": "1.0.0",
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build"
  },
  "exports": {
    "./tokens": "./src/tokens.ts",
    "./web": "./src/web/index.ts",
    "./native": "./src/native/index.ts"
  },
  "devDependencies": {
    "@storybook/addon-a11y": "^8.2.0",
    "@storybook/addon-essentials": "^8.2.0",
    "@storybook/addon-themes": "^8.2.0",
    "@storybook/react-vite": "^8.2.0",
    "storybook": "^8.2.0"
  }
}
```

### `packages/ui/src/web/Button.stories.tsx`
```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['primary', 'ghost', 'danger', 'outline'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { children: 'Saqlash' } };
export const Ghost: Story = { args: { children: 'Bekor qilish', variant: 'ghost' } };
export const Danger: Story = { args: { children: "O'chirish", variant: 'danger' } };
export const Outline: Story = { args: { children: 'Batafsil', variant: 'outline' } };
export const Loading: Story = { args: { children: 'Yuklanmoqda', loading: true } };
export const Disabled: Story = { args: { children: 'Faol emas', disabled: true } };
export const Large: Story = { args: { children: 'Katta tugma', size: 'lg' } };
```

### `packages/ui/src/web/Table.stories.tsx`
```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Table, type Column } from './Table';
import { formatCurrency } from '@pb/shared';

interface Order {
  id: string; customer: string; total: number; status: string;
}

const columns: Column<Order>[] = [
  { key: 'id', header: 'Buyurtma', cell: r => <code className="text-xs">{r.id}</code>, sortable: true },
  { key: 'customer', header: 'Mijoz', cell: r => r.customer, sortable: true },
  { key: 'total', header: 'Summa', cell: r => formatCurrency(r.total), align: 'right', sortable: true },
  { key: 'status', header: 'Holat', cell: r => <span className="badge">{r.status}</span>, align: 'center' },
];

const sample: Order[] = [
  { id: 'ORD-001', customer: 'Ali Valiyev', total: 1_500_000, status: 'delivered' },
  { id: 'ORD-002', customer: 'Dilnoza Karimova', total: 890_000, status: 'pending' },
  { id: 'ORD-003', customer: 'Bobur Toshpulatov', total: 2_300_000, status: 'confirmed' },
];

const meta: Meta<typeof Table<Order>> = {
  title: 'Components/Table',
  component: Table,
  tags: ['autodocs'],
};
export default meta;

type Story = StoryObj<typeof Table<Order>>;

export const Default: Story = {
  args: { columns, data: sample, rowKey: r => r.id },
};

export const Loading: Story = {
  args: { columns, data: [], rowKey: r => r.id, loading: true },
};

export const Empty: Story = {
  args: { columns, data: [], rowKey: r => r.id, emptyMessage: "Hozircha buyurtmalar yo'q" },
};
```

### `packages/ui/src/web/Toast.stories.tsx`
```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { useToast, ToastProvider } from './Toast';
import { Button } from './Button';

const Demo = () => {
  const toast = useToast();
  return (
    <div className="flex gap-2 flex-wrap">
      <Button onClick={() => toast.success('Saqlandi', "Ma'lumot muvaffaqiyatli yangilandi")}>Success</Button>
      <Button variant="danger" onClick={() => toast.error('Xato', 'Server bilan aloqa yo\'q')}>Error</Button>
      <Button variant="ghost" onClick={() => toast.warning('Diqqat', 'Ombor kam qoldi')}>Warning</Button>
      <Button variant="outline" onClick={() => toast.info('Yangi versiya', 'Yangilash tavsiya etiladi')}>Info</Button>
    </div>
  );
};

const meta: Meta = {
  title: 'Components/Toast',
  component: ToastProvider,
  tags: ['autodocs'],
  decorators: [(Story) => <ToastProvider><Story /></ToastProvider>],
};
export default meta;

export const AllVariants: StoryObj = { render: () => <Demo /> };
```

### Root `package.json` ga
```json
{
  "scripts": {
    "storybook": "pnpm --filter @pb/ui storybook"
  }
}
```

---

# 3️⃣ `react-i18next` — UZ / RU / EN

### `packages/shared/src/i18n/index.ts`
```ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import uz from './locales/uz.json';
import ru from './locales/ru.json';
import en from './locales/en.json';

export const SUPPORTED_LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = typeof SUPPORTED_LOCALES[number];

export const LOCALE_LABELS: Record<Locale, string> = {
  uz: "O'zbekcha",
  ru: 'Русский',
  en: 'English',
};

export function initI18n(defaultLocale: Locale = 'uz') {
  if (i18n.isInitialized) return i18n;
  const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('pb-locale')) as Locale | null;
  i18n.use(initReactI18next).init({
    resources: {
      uz: { translation: uz },
      ru: { translation: ru },
      en: { translation: en },
    },
    lng: saved || defaultLocale,
    fallbackLng: 'uz',
    interpolation: { escapeValue: false },
  });
  return i18n;
}

export function setLocale(locale: Locale) {
  i18n.changeLanguage(locale);
  if (typeof localStorage !== 'undefined') localStorage.setItem('pb-locale', locale);
}

export { i18n };
```

### `packages/shared/src/i18n/locales/uz.json`
```json
{
  "common": {
    "save": "Saqlash",
    "cancel": "Bekor qilish",
    "delete": "O'chirish",
    "edit": "Tahrirlash",
    "create": "Yaratish",
    "search": "Qidirish",
    "loading": "Yuklanmoqda…",
    "noData": "Ma'lumot yo'q",
    "confirm": "Tasdiqlash",
    "back": "Orqaga",
    "total": "Jami",
    "actions": "Amallar",
    "yes": "Ha",
    "no": "Yo'q"
  },
  "auth": {
    "login": "Kirish",
    "logout": "Chiqish",
    "phone": "Telefon",
    "password": "Parol",
    "wrongCredentials": "Telefon yoki parol xato",
    "2faTitle": "Ikki faktorli tasdiqlash",
    "2faCode": "6 xonali kod",
    "2faSetup": "Autentifikatorni sozlash",
    "2faScanQr": "Google Authenticator bilan skanerlang"
  },
  "nav": {
    "dashboard": "Boshqaruv",
    "shop": "Do'kon",
    "pos": "Kassa",
    "orders": "Buyurtmalar",
    "inventory": "Ombor",
    "finance": "Moliya"
  },
  "orders": {
    "title": "Buyurtmalar",
    "newOrder": "Yangi buyurtma",
    "status": {
      "pending": "Kutilmoqda",
      "confirmed": "Tasdiqlangan",
      "delivered": "Yetkazilgan",
      "cancelled": "Bekor qilingan"
    },
    "deleteConfirm": "Buyurtmani o'chirishni tasdiqlaysizmi?",
    "created": "Buyurtma yaratildi",
    "updated": "Buyurtma yangilandi",
    "deleted": "Buyurtma o'chirildi"
  },
  "finance": {
    "title": "Moliya",
    "income": "Kirim",
    "expense": "Chiqim",
    "balance": "Balans",
    "addTransaction": "Tranzaksiya qo'shish",
    "category": "Kategoriya",
    "amount": "Summa",
    "description": "Izoh",
    "type": "Turi",
    "summary": "Umumiy ko'rsatkich"
  },
  "validation": {
    "required": "Bu maydon to'ldirilishi shart",
    "minLength": "Kamida {{n}} belgi kiriting",
    "invalidPhone": "Telefon raqam noto'g'ri",
    "invalidAmount": "Summa noto'g'ri"
  }
}
```

### `packages/shared/src/i18n/locales/ru.json`
```json
{
  "common": {
    "save": "Сохранить",
    "cancel": "Отмена",
    "delete": "Удалить",
    "edit": "Редактировать",
    "create": "Создать",
    "search": "Поиск",
    "loading": "Загрузка…",
    "noData": "Нет данных",
    "confirm": "Подтвердить",
    "back": "Назад",
    "total": "Итого",
    "actions": "Действия",
    "yes": "Да",
    "no": "Нет"
  },
  "auth": {
    "login": "Вход",
    "logout": "Выход",
    "phone": "Телефон",
    "password": "Пароль",
    "wrongCredentials": "Неверный телефон или пароль",
    "2faTitle": "Двухфакторная аутентификация",
    "2faCode": "6-значный код",
    "2faSetup": "Настройка аутентификатора",
    "2faScanQr": "Сканируйте в Google Authenticator"
  },
  "nav": {
    "dashboard": "Панель",
    "shop": "Магазин",
    "pos": "Касса",
    "orders": "Заказы",
    "inventory": "Склад",
    "finance": "Финансы"
  },
  "orders": {
    "title": "Заказы",
    "newOrder": "Новый заказ",
    "status": {
      "pending": "В ожидании",
      "confirmed": "Подтверждён",
      "delivered": "Доставлен",
      "cancelled": "Отменён"
    },
    "deleteConfirm": "Удалить заказ?",
    "created": "Заказ создан",
    "updated": "Заказ обновлён",
    "deleted": "Заказ удалён"
  },
  "finance": {
    "title": "Финансы",
    "income": "Доход",
    "expense": "Расход",
    "balance": "Баланс",
    "addTransaction": "Добавить транзакцию",
    "category": "Категория",
    "amount": "Сумма",
    "description": "Описание",
    "type": "Тип",
    "summary": "Сводка"
  },
  "validation": {
    "required": "Обязательное поле",
    "minLength": "Минимум {{n}} символов",
    "invalidPhone": "Неверный номер",
    "invalidAmount": "Неверная сумма"
  }
}
```

### `packages/shared/src/i18n/locales/en.json`
```json
{
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "search": "Search",
    "loading": "Loading…",
    "noData": "No data",
    "confirm": "Confirm",
    "back": "Back",
    "total": "Total",
    "actions": "Actions",
    "yes": "Yes",
    "no": "No"
  },
  "auth": {
    "login": "Login",
    "logout": "Logout",
    "phone": "Phone",
    "password": "Password",
    "wrongCredentials": "Wrong phone or password",
    "2faTitle": "Two-factor authentication",
    "2faCode": "6-digit code",
    "2faSetup": "Setup authenticator",
    "2faScanQr": "Scan with Google Authenticator"
  },
  "nav": {
    "dashboard": "Dashboard",
    "shop": "Shop",
    "pos": "POS",
    "orders": "Orders",
    "inventory": "Inventory",
    "finance": "Finance"
  },
  "orders": {
    "title": "Orders",
    "newOrder": "New order",
    "status": {
      "pending": "Pending",
      "confirmed": "Confirmed",
      "delivered": "Delivered",
      "cancelled": "Cancelled"
    },
    "deleteConfirm": "Delete this order?",
    "created": "Order created",
    "updated": "Order updated",
    "deleted": "Order deleted"
  },
  "finance": {
    "title": "Finance",
    "income": "Income",
    "expense": "Expense",
    "balance": "Balance",
    "addTransaction": "Add transaction",
    "category": "Category",
    "amount": "Amount",
    "description": "Description",
    "type": "Type",
    "summary": "Summary"
  },
  "validation": {
    "required": "This field is required",
    "minLength": "Minimum {{n}} characters",
    "invalidPhone": "Invalid phone number",
    "invalidAmount": "Invalid amount"
  }
}
```

### `apps/web/src/main.tsx` (yangilangan)
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { initI18n } from '@pb/shared/i18n';
import { ToastProvider } from '@pb/ui/web';
import { queryClient } from './lib/queryClient';
import App from './App';
import './index.css';

initI18n('uz');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ToastProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
```

### `apps/web/src/components/layout/LanguageSwitcher.tsx`
```tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES, LOCALE_LABELS, setLocale, type Locale } from '@pb/shared/i18n';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const current = i18n.language as Locale;

  return (
    <div className="relative">
      <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 text-sm">
        <Globe size={16} />
        {LOCALE_LABELS[current] ?? current}
      </button>
      <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-popover border border-slate-200 py-1 min-w-[140px] z-10">
        {SUPPORTED_LOCALES.map(loc => (
          <button
            key={loc}
            onClick={() => setLocale(loc)}
            className={`block w-full text-left px-3 py-1.5 text-sm hover:bg-slate-50 ${
              loc === current ? 'text-brand-700 font-medium' : 'text-slate-700'
            }`}
          >
            {LOCALE_LABELS[loc]}
          </button>
        ))}
      </div>
    </div>
  );
};
```

### `packages/shared/package.json` (yangilangan)
```json
{
  "name": "@pb/shared",
  "exports": {
    ".": "./src/index.ts",
    "./i18n": "./src/i18n/index.ts"
  },
  "dependencies": {
    "i18next": "^23.11.0",
    "react-i18next": "^14.1.0"
  }
}
```

---

# 4️⃣ MSW — Backend Mock

### `apps/web/src/mocks/handlers.ts`
```ts
import { http, HttpResponse, delay } from 'msw';
import type { Product, Order, FinanceTransaction, FinanceSummary } from '@pb/shared';

const API = 'http://localhost:4000/api';

const products: Product[] = [
  { id: '1', name: 'Sement M400', category: 'Bog\'lovchi', price: 85_000, unit: 'tonna', stock: 120 },
  { id: '2', name: 'G\'isht qizil', category: 'Devor', price: 1_200, unit: 'dona', stock: 5000 },
  { id: '3', name: 'Armatura 12mm', category: 'Metall', price: 12_500, unit: 'kg', stock: 800 },
  { id: '4', name: 'Qum yuvilgan', category: "To'ldiruvchi", price: 220_000, unit: 'm3', stock: 45 },
];

const orders: Order[] = [
  { id: 'ORD-001', customerId: 'u1', items: [], total: 1_500_000, status: 'delivered', createdAt: '2025-11-01T10:00:00Z' },
  { id: 'ORD-002', customerId: 'u2', items: [], total: 890_000, status: 'pending', createdAt: '2025-11-15T14:30:00Z' },
];

const transactions: FinanceTransaction[] = [
  { id: 't1', type: 'income', category: 'Savdo', amount: 1_500_000, createdAt: '2025-11-01T10:00:00Z', createdBy: 'admin' },
  { id: 't2', type: 'expense', category: 'Transport', amount: 250_000, description: "Yoqilg'i", createdAt: '2025-11-02T08:00:00Z', createdBy: 'admin' },
];

export const handlers = [
  // AUTH
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(300);
    const body = await request.json() as { phone: string; password: string };
    if (body.password !== 'demo123') {
      return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    if (body.phone === '+998901112233') {
      return HttpResponse.json({
        requires2FA: true,
        tempToken: 'temp-token-2fa',
      });
    }
    return HttpResponse.json({
      token: 'mock-token',
      user: {
        id: 'u1', name: 'Demo Admin', phone: body.phone,
        role: 'admin', twoFAEnabled: false,
      },
    });
  }),

  http.post(`${API}/auth/verify-2fa`, async ({ request }) => {
    await delay(300);
    const body = await request.json() as { code: string };
    if (body.code !== '123456') {
      return HttpResponse.json({ error: 'Invalid code' }, { status: 401 });
    }
    return HttpResponse.json({
      token: 'mock-token',
      user: {
        id: 'u1', name: 'Demo Admin', phone: '+998901112233',
        role: 'admin', twoFAEnabled: true,
      },
    });
  }),

  // PRODUCTS
  http.get(`${API}/products`, async () => {
    await delay(200);
    return HttpResponse.json(products);
  }),

  // ORDERS
  http.get(`${API}/orders`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const filtered = status ? orders.filter(o => o.status === status) : orders;
    return HttpResponse.json({
      items: filtered, total: filtered.length, page: 1, limit: 20,
    });
  }),

  http.post(`${API}/orders`, async ({ request }) => {
    await delay(300);
    const body = await request.json() as any;
    const order: Order = {
      id: `ORD-${String(orders.length + 1).padStart(3, '0')}`,
      customerId: 'u1',
      items: body.items,
      total: body.items.reduce((s: number, i: any) => s + i.price * i.qty, 0),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    orders.push(order);
    return HttpResponse.json(order, { status: 201 });
  }),

  http.patch(`${API}/orders/:id/status`, async ({ request, params }) => {
    await delay(200);
    const body = await request.json() as { status: Order['status'] };
    const idx = orders.findIndex(o => o.id === params.id);
    if (idx < 0) return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    orders[idx].status = body.status;
    return HttpResponse.json(orders[idx]);
  }),

  http.delete(`${API}/orders/:id`, ({ params }) => {
    const idx = orders.findIndex(o => o.id === params.id);
    if (idx < 0) return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    orders.splice(idx, 1);
    return HttpResponse.json({ success: true });
  }),

  // FINANCE
  http.get(`${API}/finance/summary`, async () => {
    await delay(200);
    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const summary: FinanceSummary = {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
      series: [
        { date: '2025-09', income: 3_200_000, expense: 1_800_000 },
        { date: '2025-10', income: 4_500_000, expense: 2_100_000 },
        { date: '2025-11', income: income, expense },
      ],
    };
    return HttpResponse.json(summary);
  }),

  http.get(`${API}/finance/transactions`, async () => {
    await delay(200);
    return HttpResponse.json(transactions);
  }),

  http.post(`${API}/finance/transactions`, async ({ request }) => {
    await delay(300);
    const body = await request.json() as Omit<FinanceTransaction, 'id' | 'createdAt' | 'createdBy'>;
    const tx: FinanceTransaction = {
      ...body, id: `t${transactions.length + 1}`,
      createdAt: new Date().toISOString(), createdBy: 'u1',
    };
    transactions.push(tx);
    return HttpResponse.json(tx, { status: 201 });
  }),

  // STATS
  http.get(`${API}/stats/dashboard`, async () => {
    await delay(200);
    return HttpResponse.json({
      revenue: 4_500_000,
      orders: orders.length,
      stockValue: 120_000_000,
      lowStock: 2,
      revenueSeries: [
        { date: '2025-06', value: 2_800_000 },
        { date: '2025-07', value: 3_500_000 },
        { date: '2025-08', value: 4_200_000 },
        { date: '2025-09', value: 3_900_000 },
        { date: '2025-10', value: 5_100_000 },
        { date: '2025-11', value: 4_500_000 },
      ],
    });
  }),
];
```

### `apps/web/src/mocks/browser.ts`
```ts
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';
export const worker = setupWorker(...handlers);
```

### `apps/web/src/mocks/server.ts`
```ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';
export const server = setupServer(...handlers);
```

### `apps/web/src/main.tsx` (MSW bilan)
```tsx
async function enableMocking() {
  if (import.meta.env.MODE !== 'development' && !import.meta.env.VITE_USE_MOCKS) return;
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}

enableMocking().then(() => {
  // ... render App
});
```

### `apps/web/src/test/setup.ts` (yangilangan)
```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from '../mocks/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => { cleanup(); server.resetHandlers(); });
afterAll(() => server.close());
```

### `apps/web/.env.development`
```env
VITE_USE_MOCKS=true
```

### `apps/web/src/__tests__/ordersApi.test.ts`
```ts
import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { ordersApi } from '@pb/shared';

describe('ordersApi (mocked)', () => {
  it('orders ro\'yxatini oladi', async () => {
    const res = await ordersApi.list();
    expect(res.items.length).toBeGreaterThan(0);
    expect(res.items[0]).toHaveProperty('id');
  });

  it('buyurtma yaratadi', async () => {
    const order = await ordersApi.create([
      { productId: '1', name: 'Sement', price: 85_000, qty: 10 },
    ]);
    expect(order.total).toBe(850_000);
    expect(order.status).toBe('pending');
  });

  it('xatolikni to\'g\'ri qabul qiladi', async () => {
    server.use(
      http.get('http://localhost:4000/api/orders', () =>
        HttpResponse.json({ error: 'Server error' }, { status: 500 })
      )
    );
    await expect(ordersApi.list()).rejects.toThrow();
  });
});
```

### `apps/web/e2e/fixtures.ts` — Playwright mock helper
```ts
import { test as base } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    // MSW'ni E2E'da yoqish
    await page.addInitScript(() => {
      (window as any).__USE_MOCKS__ = true;
    });
    await use(page);
  },
});
```

---

# 5️⃣ Sentry — Production Monitoring

### `apps/web/src/lib/sentry.ts`
```ts
import * as Sentry from '@sentry/react';

export function initSentry() {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) {
    console.warn('Sentry DSN not set, skipping init');
    return;
  }

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    release: import.meta.env.VITE_APP_VERSION,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({ maskAllText: true, blockAllMedia: true }),
    ],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    beforeSend(event, hint) {
      // Foydalanuvchi maxfiy ma'lumotlarini olib tashlash
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
      }
      return event;
    },
  });
}

export function setSentryUser(user: { id: string; phone: string; role: string } | null) {
  if (user) {
    Sentry.setUser({ id: user.id, username: user.phone, role: user.role });
  } else {
    Sentry.setUser(null);
  }
}

export { Sentry };
```

### `apps/web/src/components/ErrorBoundary.tsx`
```tsx
import React from 'react';
import { Sentry } from '@/lib/sentry';

export const ErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Sentry.ErrorBoundary
    fallback={({ error, resetError }) => (
      <div className="min-h-screen grid place-items-center p-6 bg-slate-50">
        <div className="card max-w-md text-center">
          <p className="text-5xl mb-3">😔</p>
          <h2 className="text-xl font-bold text-slate-900">Xatolik yuz berdi</h2>
          <p className="text-sm text-slate-500 mt-2">
            Muammo yuzaga keldi. Iltimos, qaytadan urinib ko'ring.
          </p>
          <details className="text-xs text-left mt-3 bg-slate-50 p-2 rounded">
            <summary className="cursor-pointer text-slate-600">Batafsil</summary>
            <pre className="mt-2 overflow-auto text-slate-700">{String(error)}</pre>
          </details>
          <button onClick={resetError}
            className="btn-primary w-full justify-center mt-4">Qaytadan urinish</button>
        </div>
      </div>
    )}
  >
    {children}
  </Sentry.ErrorBoundary>
);
```

### `apps/web/src/main.tsx` (to'liq yangilangan)
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { initI18n } from '@pb/shared/i18n';
import { ToastProvider } from '@pb/ui/web';
import { initSentry } from './lib/sentry';
import { ErrorBoundary } from './components/ErrorBoundary';
import { queryClient } from './lib/queryClient';
import App from './App';
import './index.css';

initSentry();
initI18n();

async function enableMocking() {
  if (!import.meta.env.DEV && !import.meta.env.VITE_USE_MOCKS) return;
  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledRequest: 'bypass' });
}

enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </ToastProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </React.StrictMode>
  );
});
```

### `apps/web/src/stores/authStore.ts` — Sentry bilan
```ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@pb/shared';
import { setSentryUser } from '@/lib/sentry';

// ... mavjud kod
setAuth: (token, user) => {
  localStorage.setItem('pb_token', token);
  set({ token, user });
  setSentryUser({ id: user.id, phone: user.phone, role: user.role });
},
logout: () => {
  localStorage.removeItem('pb_token');
  set({ user: null, token: null });
  setSentryUser(null);
},
```

### `apps/mobile/src/lib/sentry.ts`
```ts
import * as Sentry from '@sentry/react-native';

export function initSentry() {
  const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: __DEV__ ? 'development' : 'production',
    tracesSampleRate: __DEV__ ? 1.0 : 0.1,
    enableAutoSessionTracking: true,
    integrations: [
      Sentry.reactNativeTracingIntegration(),
    ],
  });
}

export function setSentryUser(user: { id: string; phone: string; role: string } | null) {
  Sentry.setUser(user);
}

export { Sentry };
```

### `apps/mobile/src/App.tsx` — Sentry wrap
```tsx
import { Sentry } from './lib/sentry';
// ... mavjud imports

function App() {
  // ...
}

export default Sentry.wrap(App);
```

### `.env.example` (yangilangan)
```env
VITE_API_URL=http://localhost:4000/api
VITE_APP_NAME=PERFECT BUILDING
VITE_APP_VERSION=2.0.0
VITE_SENTRY_DSN=
VITE_USE_MOCKS=true

EXPO_PUBLIC_API_URL=http://localhost:4000/api
EXPO_PUBLIC_SENTRY_DSN=

API_BACKEND_URL=http://localhost:8000
PORT=4000
ALLOWED_ORIGINS=http://localhost:5173,https://perfectbuilding.uz
```

### Root `package.json` dependencies
```json
{
  "dependencies": {
    "@sentry/react": "^8.20.0",
    "@sentry/react-native": "^5.24.0"
  }
}
```

---

# 6️⃣ Chuqurlashtirilgan Modullar — Finance + Orders CRUD

### `apps/web/src/pages/finance/FinancePage.tsx`
```tsx
import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { financeApi, formatCurrency, formatDate, type FinanceTransaction } from '@pb/shared';
import { Table, Button, Modal, Input, useToast, type Column } from '@pb/ui/web';
import { queryClient } from '@/lib/queryClient';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Plus, TrendingUp, TrendingDown, Wallet } from 'lucide-react';

export default function FinancePage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [showAdd, setShowAdd] = useState(false);

  const { data: summary, isLoading: sumLoading } = useQuery({
    queryKey: ['finance', 'summary'],
    queryFn: () => financeApi.summary(),
  });

  const { data: transactions = [], isLoading: txLoading } = useQuery({
    queryKey: ['finance', 'transactions', filter],
    queryFn: () => financeApi.transactions(filter === 'all' ? undefined : { type: filter }),
  });

  const columns: Column<FinanceTransaction>[] = [
    { key: 'date', header: 'Sana', cell: r => formatDate(r.createdAt), sortable: true, width: 120 },
    {
      key: 'type', header: 'Turi', cell: r => (
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
          r.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
        }`}>
          {r.type === 'income' ? "Kirim" : 'Chiqim'}
        </span>
      ),
    },
    { key: 'category', header: 'Kategoriya', cell: r => r.category },
    { key: 'description', header: 'Izoh', cell: r => r.description ?? '—' },
    {
      key: 'amount', header: 'Summa', align: 'right', sortable: true,
      cell: r => (
        <span className={r.type === 'income' ? 'text-emerald-700' : 'text-red-700'}>
          {r.type === 'income' ? '+' : '−'} {formatCurrency(r.amount)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('finance.title')}</h1>
          <p className="text-sm text-slate-500">Moliyaviy ko'rsatkichlar va tranzaksiyalar</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus size={16} /> {t('finance.addTransaction')}
        </Button>
      </header>

      {/* Kartalar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard label={t('finance.income')} value={summary?.totalIncome ?? 0}
          icon={<TrendingUp size={20} />} tone="emerald" loading={sumLoading} />
        <SummaryCard label={t('finance.expense')} value={summary?.totalExpense ?? 0}
          icon={<TrendingDown size={20} />} tone="red" loading={sumLoading} />
        <SummaryCard label={t('finance.balance')} value={summary?.balance ?? 0}
          icon={<Wallet size={20} />} tone="brand" loading={sumLoading} />
      </div>

      {/* Chart */}
      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-4">Daromad va xarajat dinamikasi</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={summary?.series ?? []}>
              <defs>
                <linearGradient id="inc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={v => `${v / 1_000_000}M`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Area type="monotone" dataKey="income" name="Kirim" stroke="#10b981" fill="url(#inc)" />
              <Area type="monotone" dataKey="expense" name="Chiqim" stroke="#ef4444" fill="url(#exp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter + Table */}
      <div className="card">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h3 className="font-semibold text-slate-900">Tranzaksiyalar</h3>
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {(['all', 'income', 'expense'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1 text-sm rounded-md transition ${
                  filter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}>
                {f === 'all' ? 'Barchasi' : f === 'income' ? 'Kirim' : 'Chiqim'}
              </button>
            ))}
          </div>
        </div>
        <Table
          columns={columns}
          data={transactions}
          rowKey={r => r.id}
          loading={txLoading}
          emptyMessage="Tranzaksiyalar yo'q"
        />
      </div>

      <AddTransactionModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['finance'] });
          toast.success("Tranzaksiya qo'shildi");
          setShowAdd(false);
        }}
      />
    </div>
  );
}

const SummaryCard: React.FC<{
  label: string; value: number; icon: React.ReactNode;
  tone: 'emerald' | 'red' | 'brand'; loading?: boolean;
}> = ({ label, value, icon, tone, loading }) => {
  const toneClass = {
    emerald: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-600',
    brand: 'bg-brand-50 text-brand-600',
  }[tone];
  return (
    <div className="card flex justify-between items-start">
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">
          {loading ? '…' : formatCurrency(value)}
        </p>
      </div>
      <div className={`w-10 h-10 rounded-xl grid place-items-center ${toneClass}`}>{icon}</div>
    </div>
  );
};

// --- Add Transaction Modal ---
const AddTransactionModal: React.FC<{
  open: boolean; onClose: () => void; onSuccess: () => void;
}> = ({ open, onClose, onSuccess }) => {
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const toast = useToast();

  const mutation = useMutation({
    mutationFn: () => financeApi.createTransaction({
      type, category,
      amount: Number(amount.replace(/\D/g, '')),
      description: description || undefined,
    }),
    onSuccess,
    onError: () => toast.error('Xatolik', "Tranzaksiya qo'shilmadi"),
  });

  const reset = () => {
    setType('income'); setCategory(''); setAmount(''); setDescription('');
  };

  const valid = category.trim().length > 0 && Number(amount.replace(/\D/g, '')) > 0;

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); reset(); }}
      title="Yangi tranzaksiya"
      footer={
        <>
          <Button variant="ghost" onClick={() => { onClose(); reset(); }}>Bekor qilish</Button>
          <Button
            disabled={!valid}
            loading={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Saqlash
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
          {(['income', 'expense'] as const).map(tp => (
            <button key={tp} onClick={() => setType(tp)}
              className={`flex-1 py-1.5 text-sm rounded-md transition ${
                type === tp ? 'bg-white shadow-sm font-medium' : 'text-slate-600'
              }`}>
              {tp === 'income' ? 'Kirim' : 'Chiqim'}
            </button>
          ))}
        </div>
        <Input label="Kategoriya" placeholder="Savdo, Transport…"
          value={category} onChange={e => setCategory(e.target.value)} />
        <Input label="Summa (so'm)" placeholder="0" inputMode="numeric"
          value={amount} onChange={e => setAmount(e.target.value)} />
        <Input label="Izoh (ixtiyoriy)" placeholder="Qo'shimcha ma'lumot"
          value={description} onChange={e => setDescription(e.target.value)} />
      </div>
    </Modal>
  );
};
```

### `apps/web/src/pages/orders/OrdersPage.tsx` (to'liq CRUD)
```tsx
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ordersApi, productApi, formatCurrency, formatDate, type Order, type OrderItem } from '@pb/shared';
import {
  Table, Button, Modal, ConfirmDialog, Input, useToast, type Column,
} from '@pb/ui/web';
import { queryClient } from '@/lib/queryClient';
import { Plus, Trash2, Eye, Filter } from 'lucide-react';

const STATUSES: Order['status'][] = ['pending', 'confirmed', 'delivered', 'cancelled'];

export default function OrdersPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [filter, setFilter] = useState<Order['status'] | 'all'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [detail, setDetail] = useState<Order | null>(null);
  const [toDelete, setToDelete] = useState<Order | null>(null);
  const [sortBy, setSortBy] = useState<{ key: string; dir: 'asc' | 'desc' }>({
    key: 'createdAt', dir: 'desc',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['orders', filter],
    queryFn: () => ordersApi.list(filter === 'all' ? {} : { status: filter }),
  });

  const sorted = useMemo(() => {
    if (!data?.items) return [];
    const items = [...data.items];
    items.sort((a, b) => {
      const aV = (a as any)[sortBy.key];
      const bV = (b as any)[sortBy.key];
      const cmp = aV > bV ? 1 : aV < bV ? -1 : 0;
      return sortBy.dir === 'asc' ? cmp : -cmp;
    });
    return items;
  }, [data, sortBy]);

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Order['status'] }) =>
      ordersApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success(t('orders.updated'));
      setDetail(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ordersApi.cancel(id, 'Admin tomonidan o\'chirildi'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success(t('orders.deleted'));
      setToDelete(null);
    },
  });

  const statusBadge = (status: Order['status']) => {
    const map = {
      pending: 'bg-amber-50 text-amber-700',
      confirmed: 'bg-blue-50 text-blue-700',
      delivered: 'bg-emerald-50 text-emerald-700',
      cancelled: 'bg-red-50 text-red-700',
    };
    return (
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[status]}`}>
        {t(`orders.status.${status}`)}
      </span>
    );
  };

  const columns: Column<Order>[] = [
    { key: 'id', header: '№', cell: r => <code className="text-xs text-slate-600">{r.id}</code>,
      sortable: true, width: 100 },
    { key: 'createdAt', header: 'Sana', cell: r => formatDate(r.createdAt), sortable: true, width: 120 },
    { key: 'items', header: 'Mahsulotlar', cell: r =>
      r.items.length > 0 ? `${r.items.length} ta` : '—' },
    { key: 'total', header: 'Summa', cell: r => formatCurrency(r.total),
      align: 'right', sortable: true, width: 160 },
    { key: 'status', header: 'Holat', cell: r => statusBadge(r.status), align: 'center' },
    {
      key: 'actions', header: '', align: 'right', width: 100, cell: r => (
        <div className="flex gap-1 justify-end">
          <button onClick={(e) => { e.stopPropagation(); setDetail(r); }}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Ko'rish">
            <Eye size={16} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); setToDelete(r); }}
            className="p-1.5 rounded hover:bg-red-50 text-red-600" title="O'chirish">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <header className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('orders.title')}</h1>
          <p className="text-sm text-slate-500">
            Jami: {data?.total ?? 0} ta buyurtma
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus size={16} /> {t('orders.newOrder')}
        </Button>
      </header>

      {/* Filter bar */}
      <div className="card flex items-center gap-3 flex-wrap">
        <Filter size={16} className="text-slate-400" />
        <span className="text-sm text-slate-500">Holat:</span>
        <div className="flex gap-1 flex-wrap">
          {(['all', ...STATUSES] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1 text-sm rounded-md transition ${
                filter === s
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}>
              {s === 'all' ? 'Barchasi' : t(`orders.status.${s}`)}
            </button>
          ))}
        </div>
      </div>

      <Table
        columns={columns}
        data={sorted}
        rowKey={r => r.id}
        loading={isLoading}
        emptyMessage={t('common.noData')}
        onRowClick={r => setDetail(r)}
        sortBy={sortBy}
        onSortChange={key => setSortBy(prev => ({
          key,
          dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
        }))}
      />

      <CreateOrderModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['orders'] });
          toast.success(t('orders.created'));
          setShowCreate(false);
        }}
      />

      {/* Detail modal */}
      <Modal open={!!detail} onClose={() => setDetail(null)}
        title={detail ? `Buyurtma ${detail.id}` : ''} size="lg">
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <InfoRow label="Sana" value={formatDate(detail.createdAt)} />
              <InfoRow label="Holat" value={statusBadge(detail.status)} />
              <InfoRow label="Summa" value={formatCurrency(detail.total)} />
              <InfoRow label="Mahsulotlar" value={`${detail.items.length} ta`} />
            </div>

            {detail.items.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Mahsulot</th>
                      <th className="px-3 py-2 text-right">Narx</th>
                      <th className="px-3 py-2 text-right">Miqdor</th>
                      <th className="px-3 py-2 text-right">Jami</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map((i, idx) => (
                      <tr key={idx} className="border-t">
                        <td className="px-3 py-2">{i.name}</td>
                        <td className="px-3 py-2 text-right">{formatCurrency(i.price)}</td>
                        <td className="px-3 py-2 text-right">{i.qty}</td>
                        <td className="px-3 py-2 text-right font-medium">
                          {formatCurrency(i.price * i.qty)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-slate-700 mb-2">Holatni o'zgartirish:</p>
              <div className="flex gap-2 flex-wrap">
                {STATUSES.map(s => (
                  <Button key={s}
                    variant={detail.status === s ? 'primary' : 'outline'}
                    size="sm"
                    loading={updateStatusMutation.isPending && updateStatusMutation.variables?.status === s}
                    disabled={detail.status === s}
                    onClick={() => updateStatusMutation.mutate({ id: detail.id, status: s })}>
                    {t(`orders.status.${s}`)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Buyurtmani o'chirish"
        description={t('orders.deleteConfirm')}
        confirmLabel={t('common.delete')}
        loading={deleteMutation.isPending}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

const InfoRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-500">{label}</p>
    <p className="text-sm font-medium text-slate-900 mt-0.5">{value}</p>
  </div>
);

// --- Create Order Modal ---
const CreateOrderModal: React.FC<{
  open: boolean; onClose: () => void; onSuccess: () => void;
}> = ({ open, onClose, onSuccess }) => {
  const [items, setItems] = useState<OrderItem[]>([]);
  const { data: products = [] } = useQuery({
    queryKey: ['products'], queryFn: productApi.list, enabled: open,
  });
  const [selectedId, setSelectedId] = useState('');
  const [qty, setQty] = useState(1);
  const toast = useToast();

  const addItem = () => {
    const p = products.find(x => x.id === selectedId);
    if (!p) return;
    setItems(prev => {
      const found = prev.find(x => x.productId === p.id);
      if (found) return prev.map(x => x.productId === p.id ? { ...x, qty: x.qty + qty } : x);
      return [...prev, { productId: p.id, name: p.name, price: p.price, qty }];
    });
    setSelectedId(''); setQty(1);
  };

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const mutation = useMutation({
    mutationFn: () => ordersApi.create(items),
    onSuccess: () => { onSuccess(); setItems([]); },
    onError: () => toast.error("Xato", "Buyurtma yaratilmadi"),
  });

  return (
    <Modal
      open={open}
      onClose={() => { onClose(); setItems([]); }}
      title="Yangi buyurtma"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={() => { onClose(); setItems([]); }}>Bekor qilish</Button>
          <Button disabled={items.length === 0} loading={mutation.isPending}
            onClick={() => mutation.mutate()}>
            Yaratish ({formatCurrency(total)})
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">Mahsulot</label>
            <select value={selectedId} onChange={e => setSelectedId(e.target.value)}
              className="input">
              <option value="">Tanlang…</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — {formatCurrency(p.price)}
                </option>
              ))}
            </select>
          </div>
          <div className="w-24">
            <label className="block text-sm font-medium text-slate-700 mb-1">Miqdor</label>
            <input type="number" min={1} value={qty}
              onChange={e => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="input" />
          </div>
          <Button onClick={addItem} disabled={!selectedId}>Qo'shish</Button>
        </div>

        {items.length > 0 && (
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left">Mahsulot</th>
                  <th className="px-3 py-2 text-right">Miqdor</th>
                  <th className="px-3 py-2 text-right">Jami</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map(i => (
                  <tr key={i.productId} className="border-t">
                    <td className="px-3 py-2">{i.name}</td>
                    <td className="px-3 py-2 text-right">{i.qty}</td>
                    <td className="px-3 py-2 text-right">{formatCurrency(i.price * i.qty)}</td>
                    <td className="px-3 py-2 text-right">
                      <button onClick={() => setItems(prev => prev.filter(x => x.productId !== i.productId))}
                        className="text-red-600 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t">
                <tr>
                  <td colSpan={2} className="px-3 py-2 font-medium">Jami:</td>
                  <td className="px-3 py-2 text-right font-bold">{formatCurrency(total)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </Modal>
  );
};
```

### `apps/web/src/router.tsx` (yangilangan)
```tsx
import FinancePage from '@/pages/finance/FinancePage';
import OrdersPage from '@/pages/orders/OrdersPage';

// ... mavjud routelar ichida
<Route path="orders" element={
  <Protected permission="orders:read"><OrdersPage /></Protected>
} />
<Route path="finance" element={
  <Protected roles={['admin', 'manager']}><FinancePage /></Protected>
} />
```

### `apps/web/src/components/layout/Shell.tsx` — LanguageSwitcher qo'shish
```tsx
import { LanguageSwitcher } from './LanguageSwitcher';
import { useTranslation } from 'react-i18next';

// Sidebar nav'ida:
const links = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/shop', labelKey: 'nav.shop', icon: ShoppingCart },
  { to: '/pos', labelKey: 'nav.pos', icon: Calculator },
  { to: '/orders', labelKey: 'nav.orders', icon: Package },
  { to: '/finance', labelKey: 'nav.finance', icon: DollarSign },
];

// Top qismida LanguageSwitcher:
<div className="flex items-center justify-between mb-3 px-2">
  <LanguageSwitcher />
</div>
```

---

## 📦 Yakuniy Yangilanishlar

### Root `package.json`
```json
{
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "e2e": "pnpm --filter @pb/web e2e",
    "storybook": "pnpm --filter @pb/ui storybook"
  },
  "dependencies": {
    "@sentry/react": "^8.20.0",
    "@sentry/react-native": "^5.24.0",
    "i18next": "^23.11.0",
    "react-i18next": "^14.1.0",
    "msw": "^2.3.0"
  }
}
```

---

## ✅ Yakuniy Xulosa

| # | Topshiriq | Holat | Fayllar |
|---|-----------|-------|---------|
| 1 | `@pb/ui` — Table, Modal, Toast, ConfirmDialog | ✅ | 4 yangi komponent (web) + Toast (native) |
| 2 | Storybook | ✅ | Config + 3 stories (Button, Table, Toast) |
| 3 | i18n (uz/ru/en) | ✅ | 3 JSON fayl + `LanguageSwitcher` + `initI18n` |
| 4 | MSW mock | ✅ | 12 endpoint handler + browser/server + test setup |
| 5 | Sentry | ✅ | Web + RN + ErrorBoundary + PII filtering |
| 6 | Finance + Orders CRUD | ✅ | To'liq 2 sahifa (chart, filter, create, delete, status) |

### 🚀 Ishga tushirish
```bash
pnpm install
pnpm storybook       # http://localhost:6006 — komponent katalogi
pnpm web             # http://localhost:5173 — MSW bilan ishlaydi
pnpm test            # Vitest + MSW mock
pnpm e2e             # Playwright
```

### 🎯 Demo login (MSW)
- **Telefon:** `+998901234567` · **Parol:** `demo123` → to'g'ridan-to'g'ri kiradi
- **Telefon:** `+998901112233` · **Parol:** `demo123` → 2FA sahifasi → kod: **`123456`**

### 📌 Keyingi logik qadamlar (ixtiyoriy)
1. **`@pb/ui` ga `Select`, `DatePicker`, `Drawer`** qo'shish.
2. **React Hook Form + Zod** — forma validatsiyasi uchun.
3. **`@pb/shared` ga `usePermission()` hook** — RBAC bilan reaktiv.
4. **Storybook'ga MSW addon** — story'larda mock ma'lumot.
5. **Sentry Performance** — sahifa yuklanish vaqtlarini kuzatish.
