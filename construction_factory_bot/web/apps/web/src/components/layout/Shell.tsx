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