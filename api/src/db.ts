import { Pool } from 'pg';
import { config } from './config.js';

let pool: Pool | undefined;

/** One shared pool for the whole process. */
export function getPool(): Pool {
  if (!config.databaseUrl) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
  }
  // Managed Postgres (Neon, Render) needs TLS and says so in the URL.
  const needsTls = /sslmode=(require|verify-ca|verify-full)/.test(config.databaseUrl);
  pool ??= new Pool({
    connectionString: config.databaseUrl,
    max: 10,
    // On a free instance the database can be asleep and the service can be waking.
    // Without these a request waits on the pool until the platform kills it, and the
    // customer gets a page that never answers instead of an error we can show.
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    query_timeout: 15_000,
    ...(needsTls ? { ssl: { rejectUnauthorized: false } } : {}),
  });
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
