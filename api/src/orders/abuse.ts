import type { Pool } from 'pg';
import { checkRateLimit } from '../auth/rateLimit.js';

const PHONE_LIMIT = 3;
const PHONE_WINDOW_MS = 30 * 60 * 1000;
const IP_LIMIT = 10;
const IP_WINDOW_MS = 30 * 60 * 1000;
const LOOKBACK_MS = 24 * 60 * 60 * 1000;

/** Digits only, so 0101 012 1080 and 01010121080 are the same number. */
export function normalizePhone(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

/**
 * A phone may place three orders in half an hour and one address may place ten,
 * which is generous for a real customer and stops a script filling the table.
 */
export function checkOrderRateLimit(
  phone: string,
  ip: string,
): { allowed: boolean; retryAfterMs: number } {
  const byPhone = checkRateLimit(`order:phone:${normalizePhone(phone)}`, PHONE_LIMIT, PHONE_WINDOW_MS);
  if (!byPhone.allowed) return byPhone;

  return checkRateLimit(`order:ip:${ip}`, IP_LIMIT, IP_WINDOW_MS);
}

/**
 * Flags an order instead of blocking it: the same number arriving under a different
 * name is worth a look, but it is often a family ordering for each other, so the
 * restaurant decides. The staff screen shows the flag.
 */
export async function findFlagReason(
  pool: Pool,
  input: { phone: string; customerName: string },
  now = new Date(),
): Promise<string | null> {
  const digits = normalizePhone(input.phone);
  if (digits.length === 0) return null;

  const { rows } = await pool.query<{ customer_name: string }>(
    `SELECT customer_name
       FROM orders
      WHERE phone_digits = $1 AND created_at > $2
      LIMIT 20`,
    [digits, new Date(now.getTime() - LOOKBACK_MS)],
  );

  const name = input.customerName.trim();
  const differentName = rows.some((row) => row.customer_name.trim() !== name);
  return differentName ? 'same_phone_different_name' : null;
}
