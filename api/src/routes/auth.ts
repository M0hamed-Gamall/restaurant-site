import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { hashPassword, verifyPassword } from '../auth/passwords.js';
import { checkRateLimit } from '../auth/rateLimit.js';
import { createSession, deleteOtherSessions, deleteSession } from '../auth/sessions.js';
import { bearerToken, currentUser, requireAuth } from '../middleware/auth.js';
import { findUserByEmail, findUserWithPassword, updatePasswordHash } from '../repositories/userRepository.js';

const loginSchema = z.object({
  email: z.string().trim().min(3).max(200),
  password: z.string().min(1).max(200),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10).max(200),
});

const LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export function authRouter(pool: Pool): Router {
  const router = Router();

  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_login' });
      return;
    }

    const limit = checkRateLimit(`login:${req.ip ?? 'unknown'}`, LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!limit.allowed) {
      res.setHeader('retry-after', Math.ceil(limit.retryAfterMs / 1000));
      res.status(429).json({ error: 'too_many_attempts' });
      return;
    }

    const user = await findUserByEmail(pool, parsed.data.email);
    // Same answer for an unknown email and a wrong password, so the endpoint does
    // not tell an attacker which addresses have accounts.
    const ok = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
    // Customers sign in with a phone number, not an email, and never belong here.
    if (!user || !ok || !user.isActive || user.role === 'customer') {
      res.status(401).json({ error: 'invalid_credentials' });
      return;
    }

    const session = await createSession(pool, user.id);
    res.status(200).json({
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
      user: { id: user.id, email: user.email, role: user.role },
    });
  });

  router.post('/logout', async (req, res) => {
    const token = bearerToken(req);
    if (token) await deleteSession(pool, token);
    res.status(204).end();
  });

  router.get('/me', requireAuth(pool), (_req, res) => {
    res.json({ user: currentUser(res) });
  });

  router.post('/password', requireAuth(pool), async (req, res) => {
    const parsed = passwordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_password' });
      return;
    }

    const user = currentUser(res);
    const stored = await findUserWithPassword(pool, user.id);
    if (!stored || !(await verifyPassword(parsed.data.currentPassword, stored.passwordHash))) {
      res.status(403).json({ error: 'wrong_password' });
      return;
    }

    await updatePasswordHash(pool, user.id, await hashPassword(parsed.data.newPassword));
    // Keep the current device signed in, drop the rest.
    await deleteOtherSessions(pool, user.id, res.locals.token as string | undefined);
    res.status(204).end();
  });

  return router;
}
