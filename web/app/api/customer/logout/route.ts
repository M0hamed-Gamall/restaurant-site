import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { apiBaseUrl } from '@/lib/api';
import { CUSTOMER_COOKIE } from '@/lib/customer-session';

/** Clears the customer cookie and revokes the session behind it. */
export async function POST() {
  const store = await cookies();
  const token = store.get(CUSTOMER_COOKIE)?.value;

  if (token) {
    await fetch(`${apiBaseUrl()}/api/customer/logout`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}` },
      cache: 'no-store',
    }).catch(() => undefined);
  }

  const answer = NextResponse.json({ ok: true });
  answer.cookies.set({ name: CUSTOMER_COOKIE, value: '', path: '/', maxAge: 0 });
  return answer;
}
