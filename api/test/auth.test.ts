import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { hashPassword, verifyPassword } from '../src/auth/passwords.js';
import { resetRateLimits } from '../src/auth/rateLimit.js';
import { createUser } from '../src/repositories/userRepository.js';
import { createTestPool } from './helpers.js';

let pool: Pool;

beforeEach(() => {
  resetRateLimits();
});

afterEach(async () => {
  await pool?.end();
});

async function seedUser(role: 'admin' | 'staff' = 'staff', password = 'correct horse battery') {
  return createUser(pool, {
    email: `${role}@makani.test`,
    passwordHash: await hashPassword(password),
    role,
  });
}

function login(email: string, password: string) {
  return request(createApp({ pool })).post('/api/auth/login').send({ email, password });
}

describe('passwords', () => {
  it('accepts the right password and rejects a wrong one', async () => {
    const stored = await hashPassword('correct horse battery');
    expect(stored).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(await verifyPassword('correct horse battery', stored)).toBe(true);
    expect(await verifyPassword('correct horse batteru', stored)).toBe(false);
  });

  it('refuses a hash it does not understand instead of throwing', async () => {
    expect(await verifyPassword('anything', 'not-a-hash')).toBe(false);
    expect(await verifyPassword('anything', '')).toBe(false);
  });
});

describe('POST /api/auth/login', () => {
  it('returns a session token and the user for the right password', async () => {
    pool = await createTestPool();
    await seedUser('staff');

    const response = await login('staff@makani.test', 'correct horse battery').expect(200);

    expect(response.body.token).toMatch(/^[A-Za-z0-9_-]{40,}$/);
    expect(response.body.user).toEqual({ id: expect.any(Number), email: 'staff@makani.test', role: 'staff' });
    expect(response.body.expiresAt).toBeTruthy();
  });

  it('answers the same way for a wrong password and an unknown email', async () => {
    pool = await createTestPool();
    await seedUser('staff');

    const wrong = await login('staff@makani.test', 'nope').expect(401);
    const unknown = await login('nobody@makani.test', 'nope').expect(401);

    expect(wrong.body.error).toBe('invalid_credentials');
    expect(unknown.body.error).toBe('invalid_credentials');
  });

  it('refuses a disabled account', async () => {
    pool = await createTestPool();
    const user = await seedUser('staff');
    await pool.query('UPDATE users SET is_active = FALSE WHERE id = $1', [user.id]);

    await login('staff@makani.test', 'correct horse battery').expect(401);
  });

  it('stops guessing after ten attempts from one address', async () => {
    pool = await createTestPool();
    await seedUser('staff');

    for (let attempt = 0; attempt < 10; attempt += 1) {
      await login('staff@makani.test', 'wrong').expect(401);
    }

    const blocked = await login('staff@makani.test', 'correct horse battery').expect(429);
    expect(blocked.body.error).toBe('too_many_attempts');
    expect(blocked.headers['retry-after']).toBeTruthy();
  });
});

describe('sessions', () => {
  it('reports the signed-in user on /me and refuses without a token', async () => {
    pool = await createTestPool();
    await seedUser('admin');
    const { body } = await login('admin@makani.test', 'correct horse battery').expect(200);

    await request(createApp({ pool })).get('/api/auth/me').expect(401);

    const me = await request(createApp({ pool }))
      .get('/api/auth/me')
      .set('authorization', `Bearer ${body.token}`)
      .expect(200);

    expect(me.body.user.email).toBe('admin@makani.test');
    expect(me.body.user.role).toBe('admin');
  });

  it('stops accepting the token after logout', async () => {
    pool = await createTestPool();
    await seedUser('staff');
    const { body } = await login('staff@makani.test', 'correct horse battery').expect(200);

    await request(createApp({ pool }))
      .post('/api/auth/logout')
      .set('authorization', `Bearer ${body.token}`)
      .expect(204);

    await request(createApp({ pool }))
      .get('/api/auth/me')
      .set('authorization', `Bearer ${body.token}`)
      .expect(401);
  });

  it('stops accepting an expired token', async () => {
    pool = await createTestPool();
    await seedUser('staff');
    const { body } = await login('staff@makani.test', 'correct horse battery').expect(200);

    await pool.query('UPDATE sessions SET expires_at = now() - interval \'1 minute\'');

    await request(createApp({ pool }))
      .get('/api/auth/me')
      .set('authorization', `Bearer ${body.token}`)
      .expect(401);
  });
});

describe('POST /api/auth/password', () => {
  it('changes the password, keeps this session and signs out the others', async () => {
    pool = await createTestPool();
    await seedUser('staff');
    const first = await login('staff@makani.test', 'correct horse battery').expect(200);
    const second = await login('staff@makani.test', 'correct horse battery').expect(200);

    await request(createApp({ pool }))
      .post('/api/auth/password')
      .set('authorization', `Bearer ${first.body.token}`)
      .send({ currentPassword: 'correct horse battery', newPassword: 'a new long password' })
      .expect(204);

    await login('staff@makani.test', 'correct horse battery').expect(401);
    await login('staff@makani.test', 'a new long password').expect(200);

    await request(createApp({ pool }))
      .get('/api/auth/me')
      .set('authorization', `Bearer ${first.body.token}`)
      .expect(200);

    await request(createApp({ pool }))
      .get('/api/auth/me')
      .set('authorization', `Bearer ${second.body.token}`)
      .expect(401);
  });

  it('refuses a change when the current password is wrong', async () => {
    pool = await createTestPool();
    await seedUser('staff');
    const { body } = await login('staff@makani.test', 'correct horse battery').expect(200);

    await request(createApp({ pool }))
      .post('/api/auth/password')
      .set('authorization', `Bearer ${body.token}`)
      .send({ currentPassword: 'wrong', newPassword: 'a new long password' })
      .expect(403);
  });

  it('refuses a new password that is too short', async () => {
    pool = await createTestPool();
    await seedUser('staff');
    const { body } = await login('staff@makani.test', 'correct horse battery').expect(200);

    await request(createApp({ pool }))
      .post('/api/auth/password')
      .set('authorization', `Bearer ${body.token}`)
      .send({ currentPassword: 'correct horse battery', newPassword: 'short' })
      .expect(400);
  });
});
