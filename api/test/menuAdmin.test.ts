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
  for (const role of ['staff', 'admin'] as const) {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: `${role}@makani.test`, password: 'correct horse battery' })
      .expect(200);
    if (role === 'staff') staffToken = login.body.token;
    else adminToken = login.body.token;
  }
}

const admin = () => request(createApp({ pool }));

describe('GET /api/menu/admin', () => {
  it('is closed without a session and closed to staff', async () => {
    await setUp();

    await admin().get('/api/menu/admin').expect(401);
    await admin().get('/api/menu/admin').set('authorization', `Bearer ${staffToken}`).expect(403);
  });

  it('shows hidden dishes and dishes with no price to an admin', async () => {
    await setUp();

    const response = await admin()
      .get('/api/menu/admin')
      .set('authorization', `Bearer ${adminToken}`)
      .expect(200);

    const names = response.body.categories.flatMap((category: { items: { name: string }[] }) =>
      category.items.map((item) => item.name),
    );
    expect(names).toContain('حمام محشي');
    expect(names).toContain('طبق بدون سعر');
    const hidden = response.body.categories
      .flatMap((category: { items: { name: string; isAvailable: boolean }[] }) => category.items)
      .find((item: { name: string }) => item.name === 'حمام محشي');
    expect(hidden.isAvailable).toBe(false);
  });
});

describe('POST /api/menu/categories', () => {
  it('creates a category an admin can put dishes in', async () => {
    await setUp();

    const response = await admin()
      .post('/api/menu/categories')
      .set('authorization', `Bearer ${adminToken}`)
      .send({ slug: 'soups', name: 'شوربة', note: '' })
      .expect(201);

    expect(response.body.category).toMatchObject({ slug: 'soups', name: 'شوربة' });
  });

  it('refuses a duplicate slug and a bad price on a new dish', async () => {
    await setUp();

    await admin()
      .post('/api/menu/categories')
      .set('authorization', `Bearer ${adminToken}`)
      .send({ slug: 'test-grills', name: 'مكرر', note: '' })
      .expect(409);

    await admin()
      .post(`/api/menu/categories/${menu.grillsCategoryId}/items`)
      .set('authorization', `Bearer ${adminToken}`)
      .send({ name: 'كباب غلط', variants: [{ label: '', priceEgp: -5 }] })
      .expect(400);
  });
});

describe('menu items and variants', () => {
  it('adds a dish with sizes, edits a price, and hides it again', async () => {
    await setUp();

    const created = await admin()
      .post(`/api/menu/categories/${menu.grillsCategoryId}/items`)
      .set('authorization', `Bearer ${adminToken}`)
      .send({
        name: 'ريش',
        description: '',
        variants: [
          { label: 'ربع', priceEgp: 300 },
          { label: 'نص', priceEgp: 550 },
        ],
      })
      .expect(201);

    const dish = created.body.categories
      .flatMap((category: { items: { name: string; variants: { id: number; label: string }[] }[] }) => category.items)
      .find((item: { name: string }) => item.name === 'ريش');
    expect(dish.variants).toHaveLength(2);

    // The price change is what the customer sees on the public menu.
    await admin()
      .patch(`/api/menu/variants/${dish.variants[0].id}`)
      .set('authorization', `Bearer ${adminToken}`)
      .send({ priceEgp: 320 })
      .expect(200);

    const publicMenu = await admin().get('/api/menu').expect(200);
    const onMenu = publicMenu.body.categories
      .flatMap((category: { items: { name: string; variants: { priceEgp: number }[] }[] }) => category.items)
      .find((item: { name: string }) => item.name === 'ريش');
    expect(onMenu.variants[0].priceEgp).toBe(320);

    // Hiding it takes it off the customer menu without deleting its history.
    await admin()
      .patch(`/api/menu/items/${dish.id}`)
      .set('authorization', `Bearer ${adminToken}`)
      .send({ isAvailable: false })
      .expect(200);

    const afterHide = await admin().get('/api/menu').expect(200);
    const names = afterHide.body.categories.flatMap((category: { items: { name: string }[] }) =>
      category.items.map((item) => item.name),
    );
    expect(names).not.toContain('ريش');
  });

  it('refuses to delete a category that still has dishes', async () => {
    await setUp();

    await admin()
      .delete(`/api/menu/categories/${menu.grillsCategoryId}`)
      .set('authorization', `Bearer ${adminToken}`)
      .expect(409);
  });

  it('does not let staff write the menu at all', async () => {
    await setUp();

    await admin()
      .post('/api/menu/categories')
      .set('authorization', `Bearer ${staffToken}`)
      .send({ slug: 'soups', name: 'شوربة' })
      .expect(403);

    await admin()
      .patch(`/api/menu/variants/${menu.kababQuarter}`)
      .set('authorization', `Bearer ${staffToken}`)
      .send({ priceEgp: 1 })
      .expect(403);
  });
});
