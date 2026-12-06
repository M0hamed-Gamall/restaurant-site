import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/auth/passwords.js';
import { resetRateLimits } from '../src/auth/rateLimit.js';
import { createUser } from '../src/repositories/userRepository.js';
import { clearMenu, createTestPool, seedTestMenu, type TestMenu } from './helpers.js';

let pool: Pool;
let menu: TestMenu;
let staffToken: string;
let adminToken: string;

beforeEach(() => {
  resetRateLimits();
});

afterEach(async () => {
  await pool?.end();
});

async function setUp(): Promise<void> {
  pool = await createTestPool();
  await clearMenu(pool);
  menu = await seedTestMenu(pool);

  for (const role of ['staff', 'admin'] as const) {
    await createUser(pool, {
      email: `${role}@makani.test`,
      passwordHash: await hashPassword('correct horse battery'),
      role,
    });
  }

  const app = createApp({ pool });
  const staff = await request(app)
    .post('/api/auth/login')
    .send({ email: 'staff@makani.test', password: 'correct horse battery' })
    .expect(200);
  staffToken = staff.body.token;

  const admin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@makani.test', password: 'correct horse battery' })
    .expect(200);
  adminToken = admin.body.token;
}

async function placeOrder(phone: string, name: string): Promise<number> {
  const response = await request(createApp({ pool }))
    .post('/api/orders')
    .send({
      customerName: name,
      phone,
      address: 'شارع الجيش، دكرنس، الدقهلية',
      items: [{ variantId: menu.kababQuarter, quantity: 2 }],
    })
    .expect(201);

  const { rows } = await pool.query<{ id: number }>('SELECT id FROM orders ORDER BY id DESC LIMIT 1');
  return rows[0].id;
}

describe('GET /api/orders', () => {
  it('is closed without a session', async () => {
    await setUp();
    await placeOrder('01010121080', 'محمد جمال');

    await request(createApp({ pool })).get('/api/orders').expect(401);
  });

  it('lists orders newest first with the customer details', async () => {
    await setUp();
    const first = await placeOrder('01010121080', 'محمد جمال');
    const second = await placeOrder('01010121081', 'سارة');

    const response = await request(createApp({ pool }))
      .get('/api/orders')
      .set('authorization', `Bearer ${staffToken}`)
      .expect(200);

    expect(response.body.orders.map((order: { id: number }) => order.id)).toEqual([second, first]);
    expect(response.body.orders[0]).toMatchObject({
      customerName: 'سارة',
      phone: '01010121081',
      totalEgp: 500,
      status: 'pending',
    });
    expect(response.body.orders[0].items[0]).toMatchObject({ name: 'كباب', variantLabel: 'ربع', quantity: 2 });
  });

  it('filters by status', async () => {
    await setUp();
    const first = await placeOrder('01010121080', 'محمد جمال');
    await placeOrder('01010121081', 'سارة');

    await request(createApp({ pool }))
      .patch(`/api/orders/${first}/status`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'confirmed' })
      .expect(200);

    const response = await request(createApp({ pool }))
      .get('/api/orders?status=confirmed')
      .set('authorization', `Bearer ${staffToken}`)
      .expect(200);

    expect(response.body.orders).toHaveLength(1);
    expect(response.body.orders[0].id).toBe(first);
  });
});

describe('PATCH /api/orders/:id/status', () => {
  it('is closed without a session', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    await request(createApp({ pool })).patch(`/api/orders/${id}/status`).send({ status: 'confirmed' }).expect(401);
  });

  it('moves an order along the path the kitchen follows', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    for (const status of ['confirmed', 'preparing', 'out_for_delivery', 'delivered']) {
      const response = await request(createApp({ pool }))
        .patch(`/api/orders/${id}/status`)
        .set('authorization', `Bearer ${staffToken}`)
        .send({ status })
        .expect(200);
      expect(response.body.order.status).toBe(status);
    }
  });

  it('records the moment the kitchen confirmed the order', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    const confirmed = await request(createApp({ pool }))
      .patch(`/api/orders/${id}/status`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'confirmed' })
      .expect(200);

    expect(confirmed.body.order.confirmedAt).toBeTruthy();

    // Moving on does not restart the delivery countdown.
    const preparing = await request(createApp({ pool }))
      .patch(`/api/orders/${id}/status`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'preparing' })
      .expect(200);

    expect(preparing.body.order.confirmedAt).toBe(confirmed.body.order.confirmedAt);
  });

  it('refuses a jump the kitchen cannot make', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    const response = await request(createApp({ pool }))
      .patch(`/api/orders/${id}/status`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'delivered' })
      .expect(409);

    expect(response.body.error).toBe('invalid_transition');
  });

  it('refuses a status that does not exist and an unknown order', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    await request(createApp({ pool }))
      .patch(`/api/orders/${id}/status`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'shipped' })
      .expect(400);

    await request(createApp({ pool }))
      .patch('/api/orders/999999/status')
      .set('authorization', `Bearer ${staffToken}`)
      .send({ status: 'confirmed' })
      .expect(404);
  });

  it('lets an admin do the same, because admin includes the staff permissions', async () => {
    await setUp();
    const id = await placeOrder('01010121080', 'محمد جمال');

    await request(createApp({ pool }))
      .patch(`/api/orders/${id}/status`)
      .set('authorization', `Bearer ${adminToken}`)
      .send({ status: 'confirmed' })
      .expect(200);
  });
});
