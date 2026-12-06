import { createHash, randomBytes } from 'node:crypto';
import type { Pool } from 'pg';

const SESSION_DAYS = 7;

export type SessionUser = {
  id: number;
  /** What the nav shows for a customer; null for staff, who are known by email. */
  name: string | null;
  /** Staff sign in with an email; customers sign in with a phone number. */
  email: string | null;
  phone: string | null;
  role: string;
};

/** Only the hash of a token is stored, so a database dump cannot be replayed as a login. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(
  pool: Pool,
  userId: number,
  now = new Date(),
): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await pool.query('INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)', [
    hashToken(token),
    userId,
    expiresAt,
  ]);

  return { token, expiresAt };
}

/** The user behind a token, or null when the token is unknown, expired, or the account is disabled. */
export async function findSessionUser(pool: Pool, token: string): Promise<SessionUser | null> {
  const { rows } = await pool.query<SessionUser>(
    `SELECT u.id, u.name, u.email, u.phone_digits AS phone, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.id = $1 AND s.expires_at > now() AND u.is_active = TRUE`,
    [hashToken(token)],
  );

  return rows[0] ?? null;
}

export async function deleteSession(pool: Pool, token: string): Promise<void> {
  await pool.query('DELETE FROM sessions WHERE id = $1', [hashToken(token)]);
}

/** Used after a password change: every other device is signed out. */
export async function deleteOtherSessions(pool: Pool, userId: number, keepToken?: string): Promise<void> {
  if (keepToken) {
    await pool.query('DELETE FROM sessions WHERE user_id = $1 AND id <> $2', [
      userId,
      hashToken(keepToken),
    ]);
    return;
  }

  await pool.query('DELETE FROM sessions WHERE user_id = $1', [userId]);
}
