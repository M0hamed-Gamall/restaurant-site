import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import {
  categoryExists,
  createCategory,
  createItem,
  createVariant,
  deleteCategory,
  deleteItem,
  deleteVariant,
  itemExists,
  listMenu,
  listMenuForAdmin,
  updateCategory,
  updateItem,
  updateVariant,
} from '../repositories/menuRepository.js';

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(40)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'a slug is lowercase letters, digits and hyphens');

const categorySchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(80),
  note: z.string().trim().max(200).optional().default(''),
});

const categoryUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    note: z.string().trim().max(200).optional(),
    position: z.number().int().min(0).max(1000).optional(),
  })
  .refine((value) => value.name !== undefined || value.note !== undefined || value.position !== undefined, {
    message: 'nothing to update',
  });

const variantSchema = z.object({
  label: z.string().trim().max(20),
  // A price of zero is a real price here (a free extra), but a negative one is a typo.
  priceEgp: z.number().finite().min(0).max(100_000),
});

const itemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().default(''),
  isNew: z.boolean().optional().default(false),
  isAvailable: z.boolean().optional().default(true),
  variants: z.array(variantSchema).min(1).max(12),
});

const itemUpdateSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(500).optional(),
    isNew: z.boolean().optional(),
    isAvailable: z.boolean().optional(),
    position: z.number().int().min(0).max(1000).optional(),
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.description !== undefined ||
      value.isNew !== undefined ||
      value.isAvailable !== undefined ||
      value.position !== undefined,
    { message: 'nothing to update' },
  );

const variantUpdateSchema = z
  .object({
    label: z.string().trim().max(20).optional(),
    priceEgp: z.number().finite().min(0).max(100_000).optional(),
    position: z.number().int().min(0).max(1000).optional(),
  })
  .refine(
    (value) => value.label !== undefined || value.priceEgp !== undefined || value.position !== undefined,
    { message: 'nothing to update' },
  );

import type { Response } from 'express';

function invalid(res: Response, error: string, details?: unknown) {
  res.status(400).json(details === undefined ? { error } : { error, details });
}

function idParam(req: { params: { id?: string } }): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function menuRouter(pool: Pool): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const categories = await listMenu(pool);
    res.json({ categories });
  });

  // Everything below is the admin's menu desk: staff who only run orders
  // (role "staff") get a 403 from requirePermission, not a silent empty page.
  const admin = Router();
  admin.use(requireAuth(pool), requirePermission('menu:write'));

  // The full menu, hidden dishes included, for the admin screen.
  admin.get('/admin', async (_req, res) => {
    res.json({ categories: await listMenuForAdmin(pool) });
  });

  admin.post('/categories', async (req, res) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      invalid(res, 'invalid_category', parsed.error.issues);
      return;
    }
    const category = await createCategory(pool, parsed.data);
    if (!category) {
      res.status(409).json({ error: 'slug_taken' });
      return;
    }
    res.status(201).json({ category });
  });

  admin.patch('/categories/:id', async (req, res) => {
    const id = idParam(req);
    const parsed = categoryUpdateSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      invalid(res, 'invalid_category');
      return;
    }
    const updated = await updateCategory(pool, id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'category_not_found' });
      return;
    }
    res.json({ categories: await listMenuForAdmin(pool) });
  });

  admin.delete('/categories/:id', async (req, res) => {
    const id = idParam(req);
    if (id === null) {
      invalid(res, 'invalid_category_id');
      return;
    }
    const result = await deleteCategory(pool, id);
    if (result === 'has-items') {
      res.status(409).json({ error: 'category_has_items' });
      return;
    }
    if (result === 'missing') {
      res.status(404).json({ error: 'category_not_found' });
      return;
    }
    res.status(204).end();
  });

  admin.post('/categories/:id/items', async (req, res) => {
    const id = idParam(req);
    const parsed = itemSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      invalid(res, 'invalid_item', parsed.error?.issues);
      return;
    }
    const itemId = (await categoryExists(pool, id)) ? await createItem(pool, id, parsed.data) : null;
    if (itemId === null) {
      res.status(404).json({ error: 'category_not_found' });
      return;
    }
    res.status(201).json({ categories: await listMenuForAdmin(pool) });
  });

  admin.patch('/items/:id', async (req, res) => {
    const id = idParam(req);
    const parsed = itemUpdateSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      invalid(res, 'invalid_item');
      return;
    }
    const updated = await updateItem(pool, id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'item_not_found' });
      return;
    }
    res.json({ categories: await listMenuForAdmin(pool) });
  });

  admin.delete('/items/:id', async (req, res) => {
    const id = idParam(req);
    if (id === null) {
      invalid(res, 'invalid_item_id');
      return;
    }
    const result = await deleteItem(pool, id);
    if (result === 'missing') {
      res.status(404).json({ error: 'item_not_found' });
      return;
    }
    // 'hidden' means the dish was on an old order, so it stays in the database
    // and only leaves the customer menu. The admin screen says so.
    res.json({ result, categories: await listMenuForAdmin(pool) });
  });

  admin.post('/items/:id/variants', async (req, res) => {
    const id = idParam(req);
    const parsed = variantSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      invalid(res, 'invalid_variant', parsed.error?.issues);
      return;
    }
    const variantId = (await itemExists(pool, id)) ? await createVariant(pool, id, parsed.data) : null;
    if (variantId === null) {
      res.status(404).json({ error: 'item_not_found' });
      return;
    }
    res.status(201).json({ categories: await listMenuForAdmin(pool) });
  });

  admin.patch('/variants/:id', async (req, res) => {
    const id = idParam(req);
    const parsed = variantUpdateSchema.safeParse(req.body);
    if (id === null || !parsed.success) {
      invalid(res, 'invalid_variant');
      return;
    }
    const updated = await updateVariant(pool, id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'variant_not_found' });
      return;
    }
    res.json({ categories: await listMenuForAdmin(pool) });
  });

  admin.delete('/variants/:id', async (req, res) => {
    const id = idParam(req);
    if (id === null) {
      invalid(res, 'invalid_variant_id');
      return;
    }
    const result = await deleteVariant(pool, id);
    if (result === 'in-use') {
      res.status(409).json({ error: 'variant_in_use' });
      return;
    }
    if (result === 'missing') {
      res.status(404).json({ error: 'variant_not_found' });
      return;
    }
    res.status(204).end();
  });

  router.use(admin);

  return router;
}
