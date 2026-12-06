import type { Pool } from 'pg';
import { hashPassword } from './passwords.js';
import { countUsersWithRole, createUser, normalizeEmail } from '../repositories/userRepository.js';

const MIN_PASSWORD_LENGTH = 10;

export type BootstrapResult = 'created' | 'exists' | 'skipped';

/**
 * Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD, once, on boot.
 * With no shell access to the database this is how the restaurant gets in the
 * first time. It never invents a password: with either variable missing it warns
 * and does nothing.
 */
export async function ensureAdminFromEnv(
  pool: Pool,
  env: NodeJS.ProcessEnv = process.env,
): Promise<BootstrapResult> {
  const email = env.ADMIN_EMAIL ? normalizeEmail(env.ADMIN_EMAIL) : '';
  const password = env.ADMIN_PASSWORD ?? '';

  if (await countUsersWithRole(pool, 'admin')) return 'exists';

  if (!email || !password) {
    console.warn(
      '[auth] no admin account yet and ADMIN_EMAIL/ADMIN_PASSWORD are not both set, so none was created',
    );
    return 'skipped';
  }

  if (!email.includes('@')) {
    console.warn('[auth] ADMIN_EMAIL does not look like an email address, so no admin was created');
    return 'skipped';
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    console.warn(
      `[auth] ADMIN_PASSWORD is shorter than ${MIN_PASSWORD_LENGTH} characters, so no admin was created`,
    );
    return 'skipped';
  }

  await createUser(pool, { email, passwordHash: await hashPassword(password), role: 'admin' });
  console.log(`[auth] created the first admin account for ${email}`);
  return 'created';
}
