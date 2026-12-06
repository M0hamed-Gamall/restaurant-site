import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Pool } from 'pg';
import { closePool, getPool } from './db.js';

const seedPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'seed.sql');

/**
 * Inserts the starting menu, but only when the table is empty. Running it twice,
 * or on every deploy, cannot duplicate rows.
 * Returns true when it inserted, false when there was already a menu.
 */
export async function seedMenuIfEmpty(pool: Pool): Promise<boolean> {
  const { rows } = await pool.query<{ count: number }>('SELECT count(*)::int AS count FROM menu_items');
  if (rows[0].count > 0) return false;

  await pool.query(await readFile(seedPath, 'utf8'));
  return true;
}

async function main(): Promise<void> {
  const seeded = await seedMenuIfEmpty(getPool());
  console.log(seeded ? '[seed] menu inserted' : '[seed] menu already has items, nothing inserted');
  await closePool();
}

const isDirectRun = process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((error) => {
    console.error('[seed] failed', error);
    process.exit(1);
  });
}
