import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newDb } from 'pg-mem';
import type { Pool } from 'pg';

const here = path.dirname(fileURLToPath(import.meta.url));
const schemaPath = path.resolve(here, '..', 'db', 'migrations', '001_init.sql');

/**
 * A real Postgres-compatible database in memory, with the schema applied.
 * Tests use this so they need no running database. In CI the same suite also
 * runs against a real Postgres service container (see .github/workflows/api.yml).
 */
export async function createTestPool(): Promise<Pool> {
  const db = newDb();
  await db.public.none(await readFile(schemaPath, 'utf8'));
  const adapter = db.adapters.createPg();
  return new adapter.Pool() as unknown as Pool;
}
