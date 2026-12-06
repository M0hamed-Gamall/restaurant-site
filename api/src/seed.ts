import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, getPool } from './db.js';

const seedPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'seed.sql');

async function main(): Promise<void> {
  const pool = getPool();
  await pool.query(await readFile(seedPath, 'utf8'));
  console.log('[seed] menu replaced with the placeholder data');
  await closePool();
}

main().catch((error) => {
  console.error('[seed] failed', error);
  process.exit(1);
});
