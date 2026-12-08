import { cookies } from 'next/headers';
import { apiBaseUrl } from './api';
import type { AdminMenuCategory, SessionUser, StaffOrder } from './types';

export const SESSION_COOKIE = 'makani_staff';
/** Matches the seven days the API gives a session. */
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export async function sessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** The signed-in staff member, or null when there is no session or it has expired. */
export async function sessionUser(): Promise<SessionUser | null> {
  const token = await sessionToken();
  if (!token) return null;

  try {
    const response = await fetch(`${apiBaseUrl()}/api/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return null;

    const data = (await response.json()) as { user?: SessionUser };
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function fetchStaffOrders(token: string): Promise<StaffOrder[]> {
  const response = await fetch(`${apiBaseUrl()}/api/orders?limit=50`, {
    headers: { authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) throw new Error(`The orders API answered with ${response.status}`);

  const data = (await response.json()) as { orders: StaffOrder[] };
  return data.orders;
}

/** The full menu for the admin screen: hidden dishes included. Admin only. */
export async function fetchAdminMenu(token: string): Promise<AdminMenuCategory[]> {
  const response = await fetch(`${apiBaseUrl()}/api/menu/admin`, {
    headers: { authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) throw new Error(`The menu API answered with ${response.status}`);

  const data = (await response.json()) as { categories: AdminMenuCategory[] };
  return data.categories;
}
