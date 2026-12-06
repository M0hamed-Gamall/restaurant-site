import { newDb } from 'pg-mem';
import type { Pool } from 'pg';
import { runMigrations } from '../src/migrations.js';

/** A real Postgres-compatible database in memory, with no tables yet. */
export function createEmptyPool(): Pool {
  // pg-mem refuses some statements it only half understands (CREATE TABLE ... IF NOT EXISTS
  // with constraints). Those statements are valid Postgres, and CI runs them against a real
  // Postgres container, so the coverage check only adds noise here.
  const db = newDb({ noAstCoverageCheck: true });
  const adapter = db.adapters.createPg();
  return new adapter.Pool() as unknown as Pool;
}

/**
 * The same in-memory database with the migrations applied, which is exactly what
 * the API does on boot. In CI the suite also runs the real migrations against a
 * Postgres service container (see .github/workflows/api.yml).
 */
export async function createTestPool(): Promise<Pool> {
  const pool = createEmptyPool();
  await runMigrations(pool);
  return pool;
}

/** The shipped menu ships with the migration, so tests that want their own clear it first. */
export async function clearMenu(pool: Pool): Promise<void> {
  await pool.query('DELETE FROM order_items');
  await pool.query('DELETE FROM menu_items');
  await pool.query('DELETE FROM menu_categories');
}

export type TestMenu = {
  kababQuarter: number;
  kababKilo: number;
  tarab: number;
  tea: number;
  unavailable: number;
  withoutPrice: number;
  grillsCategoryId: number;
};

/**
 * A small menu of its own, under slugs the shipped menu does not use, so these
 * tests do not depend on what the printed menu happens to contain.
 */
export async function seedTestMenu(pool: Pool): Promise<TestMenu> {
  const { rows: categories } = await pool.query<{ id: number; slug: string }>(
    `INSERT INTO menu_categories (slug, name, note, position) VALUES
       ('test-grills', 'مشويات', 'مع العيش والسلطة', 900),
       ('test-drinks', 'المشروبات', '', 901)
     RETURNING id, slug`,
  );
  const grills = categories.find((row) => row.slug === 'test-grills')?.id;
  const drinks = categories.find((row) => row.slug === 'test-drinks')?.id;
  if (!grills || !drinks) throw new Error('test categories were not created');

  const { rows: items } = await pool.query<{ id: number; name: string }>(
    `INSERT INTO menu_items (category_id, name, description, position, is_new, is_available) VALUES
       ($1, 'كباب', '', 1, FALSE, TRUE),
       ($1, 'طرب', '', 2, TRUE, TRUE),
       ($1, 'حمام محشي', 'غير متاح اليوم', 3, FALSE, FALSE),
       ($1, 'طبق بدون سعر', '', 4, FALSE, TRUE),
       ($2, 'شاي', '', 1, FALSE, TRUE)
     RETURNING id, name`,
    [grills, drinks],
  );
  const itemId = (name: string): number => {
    const found = items.find((row) => row.name === name);
    if (!found) throw new Error(`test item ${name} was not created`);
    return found.id;
  };

  const { rows: variants } = await pool.query<{ id: number; label: string; menu_item_id: number }>(
    `INSERT INTO menu_item_variants (menu_item_id, label, price_egp, position) VALUES
       ($1, 'ربع', 250.00, 1),
       ($1, 'كيلو', 1000.00, 2),
       ($2, '', 240.00, 1),
       ($3, '', 220.00, 1),
       ($4, '', 15.50, 1)
     RETURNING id, label, menu_item_id`,
    [itemId('كباب'), itemId('طرب'), itemId('حمام محشي'), itemId('شاي')],
  );
  const variantId = (itemName: string, label: string): number => {
    const found = variants.find((row) => row.menu_item_id === itemId(itemName) && row.label === label);
    if (!found) throw new Error(`test variant ${itemName}/${label} was not created`);
    return found.id;
  };

  return {
    kababQuarter: variantId('كباب', 'ربع'),
    kababKilo: variantId('كباب', 'كيلو'),
    tarab: variantId('طرب', ''),
    tea: variantId('شاي', ''),
    unavailable: variantId('حمام محشي', ''),
    withoutPrice: itemId('طبق بدون سعر'),
    grillsCategoryId: grills,
  };
}
