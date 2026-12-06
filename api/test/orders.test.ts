import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { resetRateLimits } from '../src/auth/rateLimit.js';
import { clearMenu, createTestPool, seedTestMenu, type TestMenu } from './helpers.js';

let pool: Pool;
let menu: TestMenu;

beforeEach(() => {
  resetRateLimits();
});

afterEach(async () => {
  await pool?.end();
});

async function freshMenu(): Promise<void> {
  pool = await createTestPool();
  await clearMenu(pool);
  menu = await seedTestMenu(pool);
}

function order(items: { variantId: number; quantity: number }[]) {
  return {
    customerName: 'محمد جمال',
    phone: '01022004504',
    address: 'شارع الجيش، دكرنس، الدقهلية',
    items,
  };
}

describe('POST /api/orders', () => {
  it('creates a delivery order and calculates the total on the server', async () => {
    await freshMenu();

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send({ ...order([{ variantId: menu.kababQuarter, quantity: 2 }, { variantId: menu.tea, quantity: 1 }]), totalEgp: 1 })
      .expect(201);

    expect(response.body.order).toMatchObject({ status: 'pending', totalEgp: 515.5 });
    expect(response.body.order.items).toHaveLength(2);
    expect(response.body.order.items[0]).toMatchObject({
      name: 'كباب',
      variantLabel: 'ربع',
      quantity: 2,
      unitPriceEgp: 250,
      lineTotalEgp: 500,
    });

    const { rows: orders } = await pool.query('SELECT total_egp FROM orders');
    expect(Number(orders[0].total_egp)).toBe(515.5);

    const { rows: lines } = await pool.query(
      'SELECT menu_item_variant_id, variant_label, quantity, unit_price_egp FROM order_items ORDER BY id',
    );
    expect(lines).toHaveLength(2);
    expect(Number(lines[0].menu_item_variant_id)).toBe(menu.kababQuarter);
    expect(lines[0].variant_label).toBe('ربع');
    expect(Number(lines[0].unit_price_egp)).toBe(250);
  });

  it('prices a larger size from the variant, not from the request', async () => {
    await freshMenu();

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send(order([{ variantId: menu.kababKilo, quantity: 1 }]))
      .expect(201);

    expect(response.body.order.totalEgp).toBe(1000);
  });

  it('rejects an order for an item that is not available', async () => {
    await freshMenu();

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send(order([{ variantId: menu.unavailable, quantity: 1 }]))
      .expect(400);

    expect(response.body.error).toBe('menu_item_unavailable');
    const { rows } = await pool.query('SELECT count(*)::int AS count FROM orders');
    expect(rows[0].count).toBe(0);
  });

  it('rejects a variant that does not exist', async () => {
    await freshMenu();

    const response = await request(createApp({ pool }))
      .post('/api/orders')
      .send(order([{ variantId: 999999, quantity: 1 }]))
      .expect(400);

    expect(response.body.error).toBe('unknown_menu_item');
  });

  it('rejects an order with no items', async () => {
    await freshMenu();

    const response = await request(createApp({ pool })).post('/api/orders').send(order([])).expect(400);

    expect(response.body.error).toBe('invalid_order');
  });
});
