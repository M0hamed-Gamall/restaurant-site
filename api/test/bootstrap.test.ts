import { afterEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { ensureAdminFromEnv } from '../src/auth/bootstrap.js';
import { verifyPassword } from '../src/auth/passwords.js';
import { countUsersWithRole, findUserByEmail } from '../src/repositories/userRepository.js';
import { createTestPool } from './helpers.js';

let pool: Pool;

afterEach(async () => {
  await pool?.end();
});

const env = { ADMIN_EMAIL: 'Owner@Makani.test', ADMIN_PASSWORD: 'a long enough password' };

describe('ensureAdminFromEnv', () => {
  it('creates the first admin from the environment, with a hashed password', async () => {
    pool = await createTestPool();

    await expect(ensureAdminFromEnv(pool, env)).resolves.toBe('created');

    const admin = await findUserByEmail(pool, 'owner@makani.test');
    expect(admin?.role).toBe('admin');
    expect(admin?.passwordHash).toMatch(/^scrypt\$/);
    expect(await verifyPassword('a long enough password', admin!.passwordHash)).toBe(true);
  });

  it('does nothing when an admin already exists', async () => {
    pool = await createTestPool();
    await ensureAdminFromEnv(pool, env);

    await expect(ensureAdminFromEnv(pool, { ADMIN_EMAIL: 'other@makani.test', ADMIN_PASSWORD: 'another long password' })).resolves.toBe('exists');
    expect(await countUsersWithRole(pool, 'admin')).toBe(1);
  });

  it('skips instead of inventing a password when the variables are missing', async () => {
    pool = await createTestPool();

    await expect(ensureAdminFromEnv(pool, {})).resolves.toBe('skipped');
    await expect(ensureAdminFromEnv(pool, { ADMIN_EMAIL: 'owner@makani.test' })).resolves.toBe('skipped');
    expect(await countUsersWithRole(pool, 'admin')).toBe(0);
  });

  it('skips a password that is too short and an address that is not an email', async () => {
    pool = await createTestPool();

    await expect(ensureAdminFromEnv(pool, { ADMIN_EMAIL: 'owner@makani.test', ADMIN_PASSWORD: 'short' })).resolves.toBe('skipped');
    await expect(ensureAdminFromEnv(pool, { ADMIN_EMAIL: 'not-an-email', ADMIN_PASSWORD: 'a long enough password' })).resolves.toBe('skipped');
    expect(await countUsersWithRole(pool, 'admin')).toBe(0);
  });
});
