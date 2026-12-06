import { createApp } from './app.js';
import { config } from './config.js';
import { closePool, getPool } from './db.js';

/** Starts the HTTP server. Migrations and the first seed happen in index.ts, before this. */
export function startServer(): void {
  const app = createApp({ pool: getPool() });

  const server = app.listen(config.port, () => {
    console.log(`[api] listening on http://localhost:${config.port} (${config.nodeEnv})`);
  });

  function shutdown(signal: string): void {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(() => {
      void closePool().then(() => process.exit(0));
    });
  }

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}
