import type { NextFunction, Request, Response } from 'express';
import type { Pool } from 'pg';
import { can, type Permission } from '../auth/permissions.js';
import { findSessionUser, type SessionUser } from '../auth/sessions.js';

export function bearerToken(req: Request): string | null {
  const header = req.header('authorization');
  if (!header?.toLowerCase().startsWith('bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

/**
 * Puts the signed-in user on res.locals.user, or answers 401. Every staff route
 * goes through here, so no order data is readable without a session.
 */
export function requireAuth(pool: Pool) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const token = bearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }

    const user = await findSessionUser(pool, token);
    if (!user) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }

    res.locals.user = user;
    res.locals.token = token;
    next();
  };
}

export function requirePermission(permission: Permission) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const user = res.locals.user as SessionUser | undefined;
    if (!user) {
      res.status(401).json({ error: 'unauthorized' });
      return;
    }
    if (!can(user.role, permission)) {
      res.status(403).json({ error: 'forbidden' });
      return;
    }
    next();
  };
}

export function currentUser(res: Response): SessionUser {
  return res.locals.user as SessionUser;
}
