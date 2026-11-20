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