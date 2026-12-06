import type { NextFunction, Request, Response } from 'express';

/** An error we want to send back to the client with a specific status code. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code = 'request_error',
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: 'not_found' });
}

// Express recognises an error handler by its four arguments, so `next` must stay.
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.code, message: error.message });
    return;
  }
  // express.json() rejects a body it cannot parse; that is the caller's mistake, not
  // ours, and answering 500 made a bad request look like a broken server.
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json({ error: 'invalid_json' });
    return;
  }
  console.error('[api] unhandled error', error);
  res.status(500).json({ error: 'internal_error' });
}
