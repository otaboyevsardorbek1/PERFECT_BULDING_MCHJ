import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@pb/shared';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      login: async (phone: string, password: string) => {
        set({ isLoading: true });
        try {
          // Mavjud FastAPI backend: POST /login (HTML form yoki redirect)
          // Vite proxy: /api/login -> http://127.0.0.1:8000/login
          // Server cookie set qiladi va /ga redirect qiladi.
          // Frontend uchun maslahat: so`rov redirect qiladi, ammo cookie brauzerda saqlanadi.
          // Vite dev server proxy redirectlarni oldini olmaydi, ammo cookie saqlanadi.
          await fetch('/api/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ phone, password }),
            // withCredentials brauzer cookie`larini yuboradi
            credentials: 'include',
          });
          // Login natijasidan keyin cookie brauzerda saqlanadi.
          // Endi auth holatini tekshirish uchun mountda checkAuth chaqiriladi.
          // Login muvaffaqiyatli bo`lsa — redirect natijasida user dashboardga o`tadi.
        } catch (err) {
          console.error('Login xato:', err);
          throw err;
        } finally {
          set({ isLoading: false });
        }
      },
      logout: async () => {
        try {
          await fetch('/api/logout', {
            method: 'POST',
            credentials: 'include',
          });
        } catch (err) {
          // Xatolik bo`lsa ham server cookie o`chiradi
        }
        set({ user: null, isAuthenticated: false });
      },
      checkAuth: async () => {
        set({ isLoading: true });
        try {
          const res = await fetch('/api/auth/me', {
            credentials: 'include',
          });
          if (res.ok) {
            const data = await res.json();
            set({ user: data.user, isAuthenticated: true });
          } else {
            // 401 — cookie yo`q yoki muddati o`ttgan
            set({ user: null, isAuthenticated: false });
          }
        } catch (err) {
          console.error('Auth check xato:', err);
          set({ user: null, isAuthenticated: false });
        } finally {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'pb-auth-cookie',
      // persist qilish konfigurasiyasi — cookie localStorage ga yozilmaydi,
      // balki brauzer sessionida saqlanadi. Agar sayt yo`q bo`lsa keyingi safar
      // kirganda qayta auth kerak bo`ladi (standart cookie davranishi).
      storage: {
        getItem: (name: string) => {
          const data = localStorage.getItem(name);
          return data ? JSON.parse(data) : null;
        },
        setItem: (name: string, value: any) => {
          localStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name: string) => {
          localStorage.removeItem(name);
        },
      } as any,
    }
  )
);