import { Router } from 'express';
import type { Pool } from 'pg';
import { listMenu } from '../repositories/menuRepository.js';

export function menuRouter(pool: Pool): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    const categories = await listMenu(pool);
    res.json({ categories });
  });

  return router;
}
