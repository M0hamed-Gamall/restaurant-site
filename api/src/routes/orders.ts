import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { bearerToken, requireAuth, requirePermission } from '../middleware/auth.js';
import { findSessionUser } from '../auth/sessions.js';
import { checkOrderRateLimit, findFlagReason } from '../orders/abuse.js';
import { publicOrder } from '../orders/presentation.js';
import { createOrder, listOrders, updateOrderStatus } from '../repositories/orderRepository.js';

const newOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        variantId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(30),
});

const statusSchema = z.object({
  status: z.enum(['confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']),
});

const TOO_MANY_ORDERS = 'وصلنا طلبات كتير من نفس الرقم دلوقتي. جرّب تاني بعد شوية أو اتصل بينا.';

export function ordersRouter(pool: Pool): Router {
  const router = Router();

  // Public: guest checkout. No session, so it is rate limited and flagged instead.
  router.post('/', async (req, res) => {
    const parsed = newOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'invalid_order',
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
      return;
    }

    const limit = checkOrderRateLimit(parsed.data.phone, req.ip ?? 'unknown');
    if (!limit.allowed) {
      res.setHeader('retry-after', Math.ceil(limit.retryAfterMs / 1000));
      res.status(429).json({ error: 'too_many_orders', message: TOO_MANY_ORDERS });
      return;
    }

    // A signed-in customer's order is linked to their account; a guest order stays
    // unlinked even when the phone number matches an account.
    const token = bearerToken(req);
    const signedIn = token ? await findSessionUser(pool, token) : null;
    const userId = signedIn?.role === 'customer' ? signedIn.id : null;

    const flagReason = await findFlagReason(pool, parsed.data);
    const order = await createOrder(pool, { ...parsed.data, flagReason, userId });
    // The customer gets their own number, never the sequential id.
    res.status(201).json({ order: publicOrder(order) });
  });

  // Everything below is staff only.
  router.get('/', requireAuth(pool), requirePermission('orders:read'), async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const limit = Number(req.query.limit ?? 30);
    const beforeId = Number(req.query.before);

    const orders = await listOrders(pool, {
      status,
      limit: Number.isFinite(limit) ? limit : 30,
      beforeId: Number.isFinite(beforeId) && beforeId > 0 ? beforeId : undefined,
    });

    res.json({ orders });
  });

  router.patch('/:id/status', requireAuth(pool), requirePermission('orders:update'), async (req, res) => {
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'invalid_status' });
      return;
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'invalid_order_id' });
      return;
    }

    const order = await updateOrderStatus(pool, id, parsed.data.status);
    res.json({ order });
  });

  return router;
}
