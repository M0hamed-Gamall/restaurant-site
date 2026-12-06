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

function order(phone: string, customerName = 'محمد جمال') {
  return {
    customerName,
    phone,
    address: 'شارع الجيش، دكرنس، الدقهلية',
    items: [{ variantId: menu.kababQuarter, quantity: 1 }],
  };
}

describe('rate limiting the public order endpoint', () => {
  it('stops a phone number after three orders in half an hour', async () => {
    await freshMenu();
    const app = createApp({ pool });

    for (let attempt = 0; attempt < 3; attempt += 1) {
      await request(app).post('/api/orders').send(order('01010121080')).expect(201);
    }

    const blocked = await request(app).post('/api/orders').send(order('01010121080')).expect(429);

    expect(blocked.body.error).toBe('too_many_orders');
    expect(blocked.body.message).toMatch(/اتصل بينا/);
    expect(blocked.headers['retry-after']).toBeTruthy();
  });

  it('treats the same number written differently as one number', async () => {
    await freshMenu();
    const app = createApp({ pool });

    await request(app).post('/api/orders').send(order('0101 012 1080')).expect(201);
    await request(app).post('/api/orders').send(order('01010121080')).expect(201);
    await request(app).post('/api/orders').send(order('010-101-21080')).expect(201);

    await request(app).post('/api/orders').send(order('01010121080')).expect(429);
  });

  it('also caps how many orders one address can place', async () => {
    await freshMenu();
    const app = createApp({ pool });

    for (let attempt = 0; attempt < 10; attempt += 1) {
      await request(app)
        .post('/api/orders')
        .send(order(`0100000${String(attempt).padStart(4, '0')}`))
        .expect(201);
    }

    const blocked = await request(app).post('/api/orders').send(order('01099999999')).expect(429);
    expect(blocked.body.error).toBe('too_many_orders');
  });
});

describe('flagging a repeat number under another name', () => {
  it('flags the second order when the name changes', async () => {
    await freshMenu();
    const app = createApp({ pool });

    const first = await request(app).post('/api/orders').send(order('01010121080', 'محمد جمال')).expect(201);
    expect(first.body.order).toBeTruthy();

    const second = await request(app).post('/api/orders').send(order('01010121080', 'حد تاني')).expect(201);

    const { rows } = await pool.query<{ flag_reason: string | null }>(
      'SELECT flag_reason FROM orders ORDER BY id',
    );
    expect(rows[0].flag_reason).toBeNull();
    expect(rows[1].flag_reason).toBe('same_phone_different_name');
    expect(second.status).toBe(201);
  });

  it('does not flag a repeat order under the same name', async () => {
    await freshMenu();
    const app = createApp({ pool });

    await request(app).post('/api/orders').send(order('01010121080', 'محمد جمال')).expect(201);
    await request(app).post('/api/orders').send(order('01010121080', 'محمد جمال')).expect(201);

    const { rows } = await pool.query<{ flag_reason: string | null }>(
      'SELECT flag_reason FROM orders ORDER BY id',
    );
    expect(rows.map((row) => row.flag_reason)).toEqual([null, null]);
  });
});
