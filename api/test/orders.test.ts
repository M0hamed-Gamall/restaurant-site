import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { createTestPool } from './helpers.js';

let pool: Pool;

afterEach(async () => {
  await pool?.end();
});

async function seedTwoItems(target: Pool) {
  await target.query(`
    INSERT INTO menu_items (name, description, price_egp, category, is_available) VALUES
      ('كشري', '', 60.00, 'الأطباق الرئيسية', TRUE),
      ('شاي', '', 15.00, 'المشروبات', TRUE),
      ('حمام محشي', '', 220.00, 'الأطباق الرئيسية', FALSE)
  `);
}

const validOrder = {
  customerName: 'محمد جمال',
  phone: '01022004504',
  address: 'شارع الجيش، دكرنس، الدقهلية',
  items: [
    { menuItemId: 1, quantity: 2 },
    { menuItemId: 2, quantity: 1 },
  ],
};

describe('POST /api/orders', () => {
  it('creates a delivery order and calculates the total on the server', async () => {
    pool = await createTestPool();
    await seedTwoItems(pool);

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send({ ...validOrder, totalEgp: 1 })
      .expect(201);

    expect(response.body.order).toMatchObject({ status: 'pending', totalEgp: 135 });
    expect(response.body.order.items).toHaveLength(2);

    const { rows: orders } = await pool.query('SELECT total_egp FROM orders');
    expect(Number(orders[0].total_egp)).toBe(135);

    const { rows: lines } = await pool.query('SELECT quantity, unit_price_egp FROM order_items ORDER BY id');
    expect(lines).toHaveLength(2);
    expect(Number(lines[0].unit_price_egp)).toBe(60);
  });

  it('rejects an order for an item that is not available', async () => {
    pool = await createTestPool();
    await seedTwoItems(pool);

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send({ ...validOrder, items: [{ menuItemId: 3, quantity: 1 }] })
      .expect(400);

    expect(response.body.error).toBe('menu_item_unavailable');
    const { rows } = await pool.query('SELECT count(*)::int AS count FROM orders');
    expect(rows[0].count).toBe(0);
  });

  it('rejects an order with no items', async () => {
    pool = await createTestPool();
    await seedTwoItems(pool);

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send({ ...validOrder, items: [] })
      .expect(400);

    expect(response.body.error).toBe('invalid_order');
  });
});
