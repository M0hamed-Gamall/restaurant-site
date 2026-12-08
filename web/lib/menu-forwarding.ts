import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/session';

/**
 * Forwards a staff menu request to the API with the staff session cookie.
 * The browser never talks to the API directly, and the API still decides who
 * is an admin: a staff login gets a 403 from there, not a silent empty page.
 */
export async function forwardMenuRequest(path: string, request: Request, method: string): Promise<NextResponse> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const hasBody = method === 'POST' || method === 'PATCH';
  const body = hasBody ? await request.json().catch(() => ({})) : undefined;

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    method,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
  });

  if (response.status === 204) return new NextResponse(null, { status: 204 });

  const data = await response.json().catch(() => ({ error: 'request_failed' }));
  return NextResponse.json(data, { status: response.status });
}
