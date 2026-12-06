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
