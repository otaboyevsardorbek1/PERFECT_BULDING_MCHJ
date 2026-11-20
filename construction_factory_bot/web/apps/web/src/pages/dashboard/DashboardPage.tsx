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