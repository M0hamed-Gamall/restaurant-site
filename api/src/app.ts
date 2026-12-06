import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import type { Pool } from 'pg';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { authRouter } from './routes/auth.js';
import { customerRouter } from './routes/customer.js';
import { healthRouter } from './routes/health.js';
import { menuRouter } from './routes/menu.js';
import { ordersRouter } from './routes/orders.js';

/**
 * Builds the Express app. The database pool is passed in, which is what lets the
 * tests run against an in-memory Postgres instead of a real one.
 */
export function createApp({ pool }: { pool: Pool }) {
  const app = express();

  // Render sits in front of the app, so the client address comes from X-Forwarded-For.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRouter(pool));
  app.use('/api/auth', authRouter(pool));
  app.use('/api/customer', customerRouter(pool));
  app.use('/api/menu', menuRouter(pool));
  app.use('/api/orders', ordersRouter(pool));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
