import { Pool } from 'pg';
import { config } from './config.js';

let pool: Pool | undefined;

/** One shared pool for the whole process. */
export function getPool(): Pool {
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
  }
  pool ??= new Pool({ connectionString: config.databaseUrl, max: 10 });
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
