import type { Pool } from 'pg';

export type User = {
  id: number;
  email: string;
  role: string;
  isActive: boolean;
};

export type UserWithPassword = User & { passwordHash: string };

type UserRow = {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  password_hash: string;
};

function toUser(row: UserRow): User {
  return { id: row.id, email: row.email, role: row.role, isActive: row.is_active };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(pool: Pool, email: string): Promise<UserWithPassword | null> {
  const { rows } = await pool.query<UserRow>(
    'SELECT id, email, role, is_active, password_hash FROM users WHERE email = $1',
    [normalizeEmail(email)],
  );

  const row = rows[0];
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

export async function findUserById(pool: Pool, id: number): Promise<User | null> {
  const { rows } = await pool.query<UserRow>(
    'SELECT id, email, role, is_active, password_hash FROM users WHERE id = $1',
    [id],
  );

  const row = rows[0];
  return row ? toUser(row) : null;
}

export async function countUsersWithRole(pool: Pool, role: string): Promise<number> {
  const { rows } = await pool.query<{ count: number }>(
    'SELECT count(*)::int AS count FROM users WHERE role = $1',
    [role],
  );
  return rows[0].count;
}

export async function createUser(
  pool: Pool,
  input: { email: string; passwordHash: string; role: string },
): Promise<User> {
  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (email, password_hash, role)
     VALUES ($1, $2, $3)
     RETURNING id, email, role, is_active, password_hash`,
    [normalizeEmail(input.email), input.passwordHash, input.role],
  );

  return toUser(rows[0]);
}

export async function updatePasswordHash(pool: Pool, userId: number, passwordHash: string): Promise<void> {
  await pool.query('UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2', [
    passwordHash,
    userId,
  ]);
}
