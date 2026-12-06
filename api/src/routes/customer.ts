import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { hashPassword, verifyPassword } from '../auth/passwords.js';
import { checkRateLimit } from '../auth/rateLimit.js';
import { createSession, deleteSession } from '../auth/sessions.js';
import { bearerToken, currentUser, requireAuth, requirePermission } from '../middleware/auth.js';
import { normalizePhone } from '../orders/abuse.js';
import { listOrdersForUser } from '../repositories/orderRepository.js';
import { createCustomer, findUserByPhone } from '../repositories/userRepository.js';

const phoneField = z.string().trim().min(8).max(20);

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phoneField,
  password: z.string().min(8).max(200),
});

const loginSchema = z.object({
  phone: phoneField,
  password: z.string().min(1).max(200),
});

const REGISTER_ATTEMPTS = 5;
const REGISTER_WINDOW_MS = 60 * 60 * 1000;
const LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

/** A customer's own view of an order: no other customer's details can ride along. */
function forCustomer(order: Awaited<ReturnType<typeof listOrdersForUser>>[number]) {
  return {
    id: order.id,
    status: order.status,
    totalEgp: order.totalEgp,
    createdAt: order.createdAt,
    items: order.items.map((line) => ({
      variantId: line.variantId,
      menuItemId: line.menuItemId,
      name: line.name,
      variantLabel: line.variantLabel,
      quantity: line.quantity,
      unitPriceEgp: line.unitPriceEgp,
      lineTotalEgp: line.lineTotalEgp,
    })),
  };
}

export function customerRouter(pool: Pool): Router {
  const router = Router();

  // Signing up is a guest order's neighbour: anyone can do it, so it is rate limited
  // by address and never tells the caller whether a number is already registered.
  router.post('/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_registration' });
      return;
    }

    const digits = normalizePhone(parsed.data.phone);
    if (digits.length < 10 || digits.length > 15) {
      res.status(400).json({ error: 'invalid_phone' });
      return;
    }

    const limit = checkRateLimit(`customer-register:${req.ip ?? 'unknown'}`, REGISTER_ATTEMPTS, REGISTER_WINDOW_MS);
    if (!limit.allowed) {
      res.setHeader('retry-after', Math.ceil(limit.retryAfterMs / 1000));
      res.status(429).json({ error: 'too_many_attempts' });
      return;
    }

    if (await findUserByPhone(pool, digits)) {
      res.status(409).json({ error: 'phone_taken' });
      return;
    }

    const user = await createCustomer(pool, {
      name: parsed.data.name,
      phoneDigits: digits,
      passwordHash: await hashPassword(parsed.data.password),
    });
    const session = await createSession(pool, user.id);

    res.status(201).json({
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
    });
  });

  router.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_login' });
      return;
    }

    const digits = normalizePhone(parsed.data.phone);
    const byIp = checkRateLimit(`customer-login:${req.ip ?? 'unknown'}`, LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
    const byPhone = checkRateLimit(`customer-login:phone:${digits}`, LOGIN_ATTEMPTS, LOGIN_WINDOW_MS);
    if (!byIp.allowed || !byPhone.allowed) {
      const retryAfterMs = Math.max(byIp.retryAfterMs, byPhone.retryAfterMs);
      res.setHeader('retry-after', Math.ceil(retryAfterMs / 1000));
      res.status(429).json({ error: 'too_many_attempts' });
      return;
    }

    const user = await findUserByPhone(pool, digits);
    const ok = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;
    if (!user || !ok || !user.isActive || user.role !== 'customer') {
      res.status(401).json({ error: 'invalid_credentials' });
      return;
    }

    const session = await createSession(pool, user.id);
    res.status(200).json({
      token: session.token,
      expiresAt: session.expiresAt.toISOString(),
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role },
    });
  });

  router.post('/logout', async (req, res) => {
    const token = bearerToken(req);
    if (token) await deleteSession(pool, token);
    res.status(204).end();
  });

  router.get('/me', requireAuth(pool), (_req, res) => {
    const user = currentUser(res);
    if (user.role !== 'customer') {
      res.status(403).json({ error: 'forbidden' });
      return;
    }
    res.json({ user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
  });

  router.get('/orders', requireAuth(pool), requirePermission('orders:read-own'), async (req, res) => {
    const user = currentUser(res);
    const orders = await listOrdersForUser(pool, user.id);
    res.json({ orders: orders.map(forCustomer) });
  });

  return router;
}
