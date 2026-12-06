type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

/**
 * A small in-memory limiter for the login endpoint. The API runs as one instance,
 * so process memory is enough; if it ever scales out, this moves to Postgres.
 */
export function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 15 * 60 * 1000,
  now = Date.now(),
): { allowed: boolean; retryAfterMs: number } {
  if (buckets.size > MAX_KEYS) buckets.clear();

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}

/** Tests need a clean slate between cases. */
export function resetRateLimits(): void {
  buckets.clear();
}
