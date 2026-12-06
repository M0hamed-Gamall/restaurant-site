import { closePool, getPool } from './db.js';
import { runMigrations } from './migrations.js';

async function main(): Promise<void> {
  const applied = await runMigrations(getPool());
  console.log(applied.length ? `[migrate] applied ${applied.join(', ')}` : '[migrate] nothing to apply');
  await closePool();
}

main().catch((error) => {
  console.error('[migrate] failed', error);
  process.exit(1);
});
