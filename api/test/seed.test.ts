import { afterEach, describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { seedMenuIfEmpty } from '../src/seed.js';
import { createTestPool } from './helpers.js';

let pool: Pool;

afterEach(async () => {
  await pool?.end();
});

async function menuCount(target: Pool): Promise<number> {
  const { rows } = await target.query<{ count: number }>('SELECT count(*)::int AS count FROM menu_items');
  return rows[0].count;
}

describe('seedMenuIfEmpty', () => {
  it('inserts the starting menu into an empty table', async () => {
    pool = await createTestPool();

    await expect(seedMenuIfEmpty(pool)).resolves.toBe(true);
    expect(await menuCount(pool)).toBe(21);
  });

  it('does nothing on a second run, so a redeploy cannot duplicate rows', async () => {
    pool = await createTestPool();

    await seedMenuIfEmpty(pool);
    const countAfterFirst = await menuCount(pool);

    await expect(seedMenuIfEmpty(pool)).resolves.toBe(false);
    expect(await menuCount(pool)).toBe(countAfterFirst);
  });

  it('leaves a menu that is already there alone', async () => {
    pool = await createTestPool();
    await pool.query(`INSERT INTO menu_items (name, description, price_egp, category) VALUES ('شاي', '', 15, 'المشروبات')`);

    await expect(seedMenuIfEmpty(pool)).resolves.toBe(false);
    const { rows } = await pool.query<{ name: string }>('SELECT name FROM menu_items');
    expect(rows.map((row) => row.name)).toEqual(['شاي']);
  });
});
