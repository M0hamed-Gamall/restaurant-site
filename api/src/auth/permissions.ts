/** Everything a role is allowed to do. Adding a role means adding one entry here and one migration line. */
export const PERMISSIONS = {
  admin: ['orders:read', 'orders:update', 'menu:write', 'users:manage'],
  staff: ['orders:read', 'orders:update'],
  // Customers never see the staff order list: only their own orders, and only the
  // ones they placed while signed in.
  customer: ['orders:read-own'],
} as const;

export type Role = keyof typeof PERMISSIONS;
export type Permission = (typeof PERMISSIONS)[Role][number];

export function isRole(value: string): value is Role {
  return value in PERMISSIONS;
}

export function can(role: string, permission: Permission): boolean {
  if (!isRole(role)) return false;
  return (PERMISSIONS[role] as readonly Permission[]).includes(permission);
}
