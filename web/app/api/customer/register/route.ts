import { NextResponse } from 'next/server';
import { apiBaseUrl } from '@/lib/api';
import { CUSTOMER_COOKIE, CUSTOMER_MAX_AGE_SECONDS } from '@/lib/customer-session';

/** Creates a customer account. The API returns the token; this origin keeps it in an httpOnly cookie. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));

  const response = await fetch(`${apiBaseUrl()}/api/customer/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const data = (await response.json().catch(() => ({}))) as {
    token?: string;
    user?: unknown;
    error?: string;
  };

  if (!response.ok || !data.token) {
    return NextResponse.json(data, { status: response.status });
  }

  const answer = NextResponse.json({ user: data.user }, { status: 201 });
  answer.cookies.set({
    name: CUSTOMER_COOKIE,
    value: data.token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: CUSTOMER_MAX_AGE_SECONDS,
  });

  return answer;
}
