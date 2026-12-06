import type { Pool } from 'pg';

export type User = {
  id: number;
  name: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  isActive: boolean;
};

export type UserWithPassword = User & { passwordHash: string };

type UserRow = {
  id: number;
  name: string | null;
  email: string | null;
  phone_digits: string | null;
  role: string;
  is_active: boolean;
  password_hash: string;
};

const USER_COLUMNS = 'id, name, email, phone_digits, role, is_active, password_hash';

function toUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone_digits,
    role: row.role,
    isActive: row.is_active,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(pool: Pool, email: string): Promise<UserWithPassword | null> {
  const { rows } = await pool.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE email = $1`, [
    normalizeEmail(email),
  ]);

  const row = rows[0];
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

/** Customers sign in with a phone number, so this is their lookup key. */
export async function findUserByPhone(pool: Pool, phoneDigits: string): Promise<UserWithPassword | null> {
  const { rows } = await pool.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE phone_digits = $1`, [
    phoneDigits,
  ]);

  const row = rows[0];
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

export async function findUserWithPassword(pool: Pool, id: number): Promise<UserWithPassword | null> {
  const { rows } = await pool.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id]);

  const row = rows[0];
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

export async function findUserById(pool: Pool, id: number): Promise<User | null> {
  const { rows } = await pool.query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id]);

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
     RETURNING ${USER_COLUMNS}`,
    [normalizeEmail(input.email), input.passwordHash, input.role],
  );

  return toUser(rows[0]);
}

export async function createCustomer(
  pool: Pool,
  input: { name: string; phoneDigits: string; passwordHash: string },
): Promise<User> {
  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (name, phone_digits, password_hash, role)
     VALUES ($1, $2, $3, 'customer')
     RETURNING ${USER_COLUMNS}`,
    [input.name.trim(), input.phoneDigits, input.passwordHash],
  );

  return toUser(rows[0]);
}

export async function updatePasswordHash(pool: Pool, userId: number, passwordHash: string): Promise<void> {
  await pool.query('UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2', [
    passwordHash,
    userId,
  ]);
}
