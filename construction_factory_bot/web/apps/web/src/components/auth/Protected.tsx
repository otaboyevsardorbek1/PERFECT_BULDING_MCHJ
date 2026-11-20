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
    if (!allowed) return <>{fallback ?? <div className="min-h-[60vh] grid place-items-center">🔒 Ruxsat yo'q</div>}</>;
  }

  if (permission && !can(user?.role, permission)) {
    return <>{fallback ?? <div className="min-h-[60vh] grid place-items-center">🔒 Ruxsat yo'q</div>}</>;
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

export { Forbidden };