import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiBaseUrl } from '@/lib/api';
import { CUSTOMER_COOKIE } from '@/lib/customer-session';
import { orderHeaders } from '@/lib/order-forwarding';

/**
 * The browser posts to this same-origin route, which forwards the order to the
 * API. Keeping it on our own origin means no CORS setup and no public API URL
 * baked into the bundle.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body === null) return NextResponse.json({ error: 'invalid_order' }, { status: 400 });

  // A signed-in customer's order belongs to their account, so their session goes
  // along with it. A guest order travels without one and stays unlinked.
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value ?? null;

  const response = await fetch(`${apiBaseUrl()}/api/orders`, {
    method: 'POST',
    headers: orderHeaders(token),
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await response.json().catch(() => ({}));
  return NextResponse.json(data, { status: response.status });
}
