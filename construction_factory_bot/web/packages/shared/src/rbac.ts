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