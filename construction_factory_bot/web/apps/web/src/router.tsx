import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/stores/authStore';
import { Shell } from '@/components/layout/Shell';
import { Protected } from '@/components/auth/Protected';
import LoginPage from '@/pages/auth/LoginPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import ShopPage from '@/pages/shop/ShopPage';
import { can, type Role } from '@pb/shared';

const ProtectedRoute: React.FC<{ children: React.ReactNode; permission?: string; roles?: Role | Role[]; fallback?: React.ReactNode }> = ({ children, permission, roles, fallback }) => {
  const { token, user } = useAuth();

  if (!token) return <Navigate to="/login" replace />;

  if (roles) {
    const allowed = Array.isArray(roles) ? roles.includes(user!.role) : roles === user!.role;
    if (!allowed) return <>{fallback ?? <div className="min-h-[60vh] grid place-items-center">🔒 Ruxsat yo'q</div>}</>;
  }

  if (permission && !can(user?.role, permission)) {
    return <>{fallback ?? <div className="min-h-[60vh] grid place-items-center">🔒 Ruxsat yo'q</div>}</>;
  }

  return <>{children}</>;
};

export const AppRouter = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<Protected><Shell /></Protected>}>
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="shop" element={<ShopPage />} />
      <Route path="orders" element={<Protected permission="orders:read"><div className="card">Buyurtmalar</div></Protected>} />
      <Route path="finance" element={<Protected roles={['admin', 'manager']}><div className="card">Moliya</div></Protected>} />
      <Route path="inventory" element={<Protected permission="inventory:read"><div className="card">Ombor</div></Protected>} />
      {/* POS keyingi bosqichda */}
      <Route path="pos" element={<Protected permission="pos:use"><div className="card">POS</div></Protected>} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);