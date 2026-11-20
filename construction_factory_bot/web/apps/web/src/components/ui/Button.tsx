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