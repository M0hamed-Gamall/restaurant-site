import { closePool, getPool } from './db.js';
import { runMigrations } from './migrations.js';
import { seedMenuIfEmpty } from './seed.js';
import { startServer } from './server.js';

/**
 * Boot order: bring the schema up to date, insert the starting menu if the table
 * is empty, then listen. All three steps are safe to repeat on every deploy.
 */
async function main(): Promise<void> {
  const pool = getPool();

  const applied = await runMigrations(pool);
  console.log(applied.length ? `[boot] applied migrations: ${applied.join(', ')}` : '[boot] migrations up to date');

  const seeded = await seedMenuIfEmpty(pool);
  console.log(seeded ? '[boot] starting menu inserted' : '[boot] menu already has items, seed skipped');

  startServer();
}

main().catch(async (error) => {
  console.error('[boot] failed to start', error);
  await closePool();
  process.exit(1);
});
