import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { createOrder } from '../repositories/orderRepository.js';

const newOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  address: z.string().trim().min(5).max(300),
  notes: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(30),
});

export function ordersRouter(pool: Pool): Router {
  const router = Router();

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

    const order = await createOrder(pool, parsed.data);
    res.status(201).json({ order });
  });

  return router;
}
