import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { createTestPool } from './helpers.js';

let pool: Pool;

afterEach(async () => {
  await pool?.end();
});

describe('GET /api/menu', () => {
  it('returns the available items with prices as numbers', async () => {
    pool = await createTestPool();
    await pool.query(`
      INSERT INTO menu_items (name, description, price_egp, category, is_available) VALUES
        ('كفتة مشوية', 'كفتة على الفحم', 150.50, 'الأطباق الرئيسية', TRUE),
        ('طبق ناقص', 'غير متاح اليوم', 90.00, 'الأطباق الرئيسية', FALSE)
    `);

    const response = await request(createApp({ pool })).get('/api/menu').expect(200);

    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toMatchObject({
      name: 'كفتة مشوية',
      priceEgp: 150.5,
      category: 'الأطباق الرئيسية',
      isAvailable: true,
    });
  });

  it('returns an empty list when the menu is empty', async () => {
    pool = await createTestPool();
    const response = await request(createApp({ pool })).get('/api/menu').expect(200);
    expect(response.body.items).toEqual([]);
  });
});

describe('GET /health', () => {
  it('reports the database as up', async () => {
    pool = await createTestPool();
    const response = await request(createApp({ pool })).get('/health').expect(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });
});
