import { describe, expect, it } from 'vitest';
import { runMigrations } from '../src/migrations.js';
import { createEmptyPool } from './helpers.js';

describe('runMigrations', () => {
  it('applies the schema once and does nothing on the next run', async () => {
    const pool = createEmptyPool();

    await expect(runMigrations(pool)).resolves.toEqual(['001_init.sql']);
    await expect(runMigrations(pool)).resolves.toEqual([]);

    const { rows } = await pool.query<{ name: string }>('SELECT name FROM schema_migrations ORDER BY name');
    expect(rows.map((row) => row.name)).toEqual(['001_init.sql']);

    await pool.end();
  });

  it('creates the tables the API needs', async () => {
    const pool = createEmptyPool();
    await runMigrations(pool);

    const { rows } = await pool.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
    );
    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(['menu_items', 'order_items', 'orders', 'schema_migrations']),
    );

    await pool.end();
  });
});
