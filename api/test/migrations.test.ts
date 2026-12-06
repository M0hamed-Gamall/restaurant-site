import { describe, expect, it } from 'vitest';
import { runMigrations } from '../src/migrations.js';
import { createEmptyPool } from './helpers.js';

describe('runMigrations', () => {
  it('applies the schema once and does nothing on the next run', async () => {
    const pool = createEmptyPool();

    await expect(runMigrations(pool)).resolves.toEqual([
      '001_init.sql',
      '002_menu.sql',
      '003_users.sql',
      '004_order_abuse.sql',
      '005_customer_accounts.sql',
      '006_customer_name.sql',
      '007_order_confirmed_at.sql',
      '008_menu_matches_the_printed_pages.sql',
      '009_hide_pizzas_not_on_the_page.sql',
    ]);
    await expect(runMigrations(pool)).resolves.toEqual([]);

    const { rows } = await pool.query<{ name: string }>('SELECT name FROM schema_migrations ORDER BY name');
    expect(rows.map((row) => row.name)).toEqual([
      '001_init.sql',
      '002_menu.sql',
      '003_users.sql',
      '004_order_abuse.sql',
      '005_customer_accounts.sql',
      '006_customer_name.sql',
      '007_order_confirmed_at.sql',
      '008_menu_matches_the_printed_pages.sql',
      '009_hide_pizzas_not_on_the_page.sql',
    ]);

    await pool.end();
  });

  it('creates the tables the API needs', async () => {
    const pool = createEmptyPool();
    await runMigrations(pool);

    const { rows } = await pool.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    );
    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining([
        'menu_categories',
        'menu_item_variants',
        'menu_items',
        'order_items',
        'orders',
        'schema_migrations',
        'sessions',
        'users',
      ]),
    );

    await pool.end();
  });

  it('gives every item in the menu at least one price', async () => {
    const pool = createEmptyPool();
    await runMigrations(pool);

    const { rows } = await pool.query<{ name: string }>(
      `SELECT i.name
         FROM menu_items i
         LEFT JOIN menu_item_variants v ON v.menu_item_id = i.id
        WHERE v.id IS NULL`,
    );
    expect(rows.map((row) => row.name)).toEqual([]);

    await pool.end();
  });
});
