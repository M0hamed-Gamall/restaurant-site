import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/api';

/**
 * The browser posts to this same-origin route, which forwards the order to the
 * API. Keeping it on our own origin means no CORS setup and no public API URL
 * baked into the bundle.
 */
export async function POST(request: Request) {
  const body = await request.json();

  const response = await fetch(`${apiBaseUrl()}/api/orders`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = await response.json().catch(() => ({}));
  return NextResponse.json(data, { status: response.status });
}
