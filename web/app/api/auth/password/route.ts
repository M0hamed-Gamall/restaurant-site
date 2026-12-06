import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/api';
import { SESSION_COOKIE } from '@/lib/session';

/** Changes the signed-in user's password. Other devices are signed out by the API. */
export async function POST(request: Request) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => ({}));

  const response = await fetch(`${apiBaseUrl()}/api/auth/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  if (response.status === 204) return NextResponse.json({ ok: true });

  const data = await response.json().catch(() => ({ error: 'request_failed' }));
  return NextResponse.json(data, { status: response.status });
}
