import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { clearMenu, createTestPool, seedTestMenu } from './helpers.js';

let pool: Pool;

afterEach(async () => {
  await pool?.end();
});

describe('GET /api/menu', () => {
  it('returns the menu grouped by category, with a price per variant', async () => {
    pool = await createTestPool();
    await clearMenu(pool);
    const menu = await seedTestMenu(pool);

    const response = await request(createApp({ pool })).get('/api/menu').expect(200);

    const [grills, drinks] = response.body.categories;
    expect(response.body.categories).toHaveLength(2);
    expect(grills).toMatchObject({ slug: 'test-grills', name: 'مشويات', note: 'مع العيش والسلطة' });
    expect(grills.items.map((item: { name: string }) => item.name)).toEqual(['كباب', 'طرب']);
    expect(grills.items[0].variants).toEqual([
      { id: menu.kababQuarter, label: 'ربع', priceEgp: 250 },
      { id: menu.kababKilo, label: 'كيلو', priceEgp: 1000 },
    ]);
    expect(grills.items[1]).toMatchObject({ name: 'طرب', isNew: true });
    expect(grills.items[1].variants).toEqual([{ id: menu.tarab, label: '', priceEgp: 240 }]);
    expect(drinks.items[0].variants[0].priceEgp).toBe(15.5);
  });

  it('leaves out items that are unavailable or have no price', async () => {
    pool = await createTestPool();
    await clearMenu(pool);
    await seedTestMenu(pool);

    const response = await request(createApp({ pool })).get('/api/menu').expect(200);

    const names = response.body.categories.flatMap((category: { items: { name: string }[] }) =>
      category.items.map((item) => item.name),
    );
    expect(names).not.toContain('حمام محشي');
    expect(names).not.toContain('طبق بدون سعر');
  });

  it('returns an empty list when the menu is empty', async () => {
    pool = await createTestPool();
    await clearMenu(pool);

    const response = await request(createApp({ pool })).get('/api/menu').expect(200);
    expect(response.body.categories).toEqual([]);
  });
});

describe('GET /health', () => {
  it('reports the database as up', async () => {
    pool = await createTestPool();
    const response = await request(createApp({ pool })).get('/health').expect(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });
});
