import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/auth/passwords.js';
import { resetRateLimits } from '../src/auth/rateLimit.js';
import { createSession } from '../src/auth/sessions.js';
import { createUser } from '../src/repositories/userRepository.js';
import { clearMenu, createTestPool, seedTestMenu, type TestMenu } from './helpers.js';

let pool: Pool;
let menu: TestMenu;

beforeEach(async () => {
  resetRateLimits();
  pool = await createTestPool();
  await clearMenu(pool);
  menu = await seedTestMenu(pool);
});

afterEach(async () => {
  await pool?.end();
});

function app() {
  return createApp({ pool });
}

function register(phone: string, password = 'customer-password', name = 'محمد جمال') {
  return request(app()).post('/api/customer/register').send({ name, phone, password });
}

function order(phone: string, items = [{ variantId: menu.kababQuarter, quantity: 1 }]) {
  return {
    customerName: 'محمد جمال',
    phone,
    address: 'شارع الجيش، دكرنس، الدقهلية',
    items,
  };
}

describe('POST /api/customer/register', () => {
  it('creates a customer account and stores only the hash of the password', async () => {
    const response = await register('010 1012 1080').expect(201);
    expect(response.body.user.name).toBe('محمد جمال');

    expect(response.body.token).toBeTruthy();
    expect(response.body.user).toMatchObject({ phone: '01010121080', role: 'customer' });

    const { rows } = await pool.query<{ password_hash: string; role: string; email: string | null }>(
      'SELECT password_hash, role, email FROM users WHERE phone_digits = $1',
      ['01010121080'],
    );
    expect(rows[0].role).toBe('customer');
    expect(rows[0].email).toBeNull();
    expect(rows[0].password_hash).not.toContain('customer-password');
  });

  it('refuses a phone number that already has an account', async () => {
    await register('01010121080').expect(201);
    const response = await register('01010121080').expect(409);
    expect(response.body.error).toBe('phone_taken');
  });

  it('refuses a password shorter than eight characters', async () => {
    await register('01010121080', 'short').expect(400);
  });

  it('refuses a registration with no name', async () => {
    const response = await request(app())
      .post('/api/customer/register')
      .send({ phone: '01010121080', password: 'customer-password' })
      .expect(400);
    expect(response.body.error).toBe('invalid_registration');
  });

  it('rate limits signups from one address', async () => {
    for (let i = 0; i < 5; i += 1) {
      await register(`010101210${i}0`).expect(201);
    }
    const response = await register('01010129999').expect(429);
    expect(response.body.error).toBe('too_many_attempts');
  });
});

describe('POST /api/customer/login', () => {
  it('signs a customer in with the right password and refuses the wrong one', async () => {
    await register('01010121080').expect(201);

    await request(app())
      .post('/api/customer/login')
      .send({ phone: '01010121080', password: 'wrong-password' })
      .expect(401);

    const response = await request(app())
      .post('/api/customer/login')
      .send({ phone: '010 1012 1080', password: 'customer-password' })
      .expect(200);
    expect(response.body.token).toBeTruthy();
  });

  it('does not let a staff account sign in at the customer door', async () => {
    const staff = await createUser(pool, {
      email: 'shift@makani.test',
      passwordHash: await hashPassword('staff-password-1'),
      role: 'staff',
    });
    await pool.query('UPDATE users SET phone_digits = $1 WHERE id = $2', ['01099998888', staff.id]);

    await request(app())
      .post('/api/customer/login')
      .send({ phone: '01099998888', password: 'staff-password-1' })
      .expect(401);
  });
});

describe('GET /api/customer/orders', () => {
  it('shows a customer the order they placed while signed in', async () => {
    const session = await register('01010121080').expect(201);
    const token = session.body.token as string;

    const placed = await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${token}`)
      .send(order('01010121080'))
      .expect(201);

    const response = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body.orders).toHaveLength(1);
    expect(response.body.orders[0]).toMatchObject({ number: placed.body.order.number, status: 'pending' });
    expect(response.body.orders[0].id).toBeUndefined();
    expect(response.body.orders[0].items).toHaveLength(1);
  });

  it("numbers a customer's own orders from one, without revealing the restaurant total", async () => {
    const session = await register('01010121080').expect(201);
    const token = session.body.token as string;

    // A guest order lands first, so the internal id is already ahead of the customer's count.
    await request(app()).post('/api/orders').send(order('01010129999')).expect(201);

    const first = await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${token}`)
      .send(order('01010121080'))
      .expect(201);
    const second = await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${token}`)
      .send(order('01010121080'))
      .expect(201);

    expect(first.body.order.number).toBe(1);
    expect(second.body.order.number).toBe(2);
    expect(first.body.order.id).toBeUndefined();

    const mine = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${token}`)
      .expect(200);

    expect(mine.body.orders.map((placed: { number: number }) => placed.number)).toEqual([2, 1]);
    expect(mine.body.orders[0].id).toBeUndefined();
  });

  it('tells the customer when the kitchen confirmed the order', async () => {
    const session = await register('01010121080').expect(201);
    const token = session.body.token as string;

    await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${token}`)
      .send(order('01010121080'))
      .expect(201);

    const mine = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${token}`)
      .expect(200);
    expect(mine.body.orders[0].confirmedAt).toBeNull();

    const { rows } = await pool.query<{ id: number }>('SELECT id FROM orders LIMIT 1');
    await pool.query("UPDATE orders SET status = 'confirmed', confirmed_at = now() WHERE id = $1", [rows[0].id]);

    const after = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${token}`)
      .expect(200);
    expect(after.body.orders[0].status).toBe('confirmed');
    expect(after.body.orders[0].confirmedAt).toBeTruthy();
  });

  it('never shows a guest order that merely shares the phone number', async () => {
    // Placed before the account existed, exactly like a stranger ordering to that number.
    await request(app()).post('/api/orders').send(order('01010121080')).expect(201);

    const session = await register('01010121080').expect(201);
    const response = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${session.body.token}`)
      .expect(200);

    expect(response.body.orders).toEqual([]);
  });

  it('keeps one customer out of another customer\'s orders', async () => {
    const first = await register('01010121080').expect(201);
    const second = await register('01010121081').expect(201);

    await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${first.body.token}`)
      .send(order('01010121080'))
      .expect(201);

    const mine = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${first.body.token}`)
      .expect(200);
    expect(mine.body.orders).toHaveLength(1);

    const theirs = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${second.body.token}`)
      .expect(200);
    expect(theirs.body.orders).toEqual([]);
  });

  it('answers 401 without a session and 403 for staff', async () => {
    await request(app()).get('/api/customer/orders').expect(401);

    const staff = await createUser(pool, {
      email: 'shift@makani.test',
      passwordHash: await hashPassword('staff-password-1'),
      role: 'staff',
    });
    const session = await createSession(pool, staff.id);

    await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${session.token}`)
      .expect(403);
  });

  it('does not leak the customer details the staff view carries', async () => {
    const session = await register('01010121080').expect(201);
    await request(app())
      .post('/api/orders')
      .set('authorization', `Bearer ${session.body.token}`)
      .send(order('01010121080'))
      .expect(201);

    const response = await request(app())
      .get('/api/customer/orders')
      .set('authorization', `Bearer ${session.body.token}`)
      .expect(200);

    expect(response.body.orders[0]).not.toHaveProperty('phone');
    expect(response.body.orders[0]).not.toHaveProperty('address');
    expect(response.body.orders[0]).not.toHaveProperty('flagReason');
  });
});
