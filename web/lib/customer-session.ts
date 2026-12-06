import { cookies } from 'next/headers';
import { apiBaseUrl } from './api';
import type { Order, SessionUser } from './types';

/** Separate from the staff cookie, so a customer session never opens the staff area. */
export const CUSTOMER_COOKIE = 'makani_customer';
export const CUSTOMER_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export async function customerToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CUSTOMER_COOKIE)?.value ?? null;
}

/** The signed-in customer, or null when there is no session or it has expired. */
export async function customerUser(): Promise<SessionUser | null> {
  const token = await customerToken();
  if (!token) return null;

  try {
    const response = await fetch(`${apiBaseUrl()}/api/customer/me`, {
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

export async function fetchMyOrders(token: string): Promise<Order[]> {
  const response = await fetch(`${apiBaseUrl()}/api/customer/orders`, {
    headers: { authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) throw new Error(`The orders API answered with ${response.status}`);

  const data = (await response.json()) as { orders: Order[] };
  return data.orders;
}
