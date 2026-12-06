import { closePool, getPool } from './db.js';
import { ensureAdminFromEnv } from './auth/bootstrap.js';
import { runMigrations } from './migrations.js';
import { startServer } from './server.js';

/**
 * Boot order: bring the schema up to date, then listen. The menu itself ships as a
 * migration, so a fresh database has the full menu as soon as the schema is in.
 */
async function main(): Promise<void> {
  const pool = getPool();

  const applied = await runMigrations(pool);
  console.log(applied.length ? `[boot] applied migrations: ${applied.join(', ')}` : '[boot] migrations up to date');

  const admin = await ensureAdminFromEnv(pool);
  if (admin === 'created') console.log('[boot] first admin account created');

  startServer();
}

main().catch(async (error) => {
  console.error('[boot] failed to start', error);
  await closePool();
  process.exit(1);
});
