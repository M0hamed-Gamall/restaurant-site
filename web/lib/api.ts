import type { MenuCategory } from './types';

/** Where the API lives. Inside Docker Compose this is http://api:4000. */
export function apiBaseUrl(): string {
  return process.env.API_URL ?? 'http://localhost:4000';
}

// A free Render service sleeps when it is idle, and the request that wakes it
// can take half a minute. Two short retries turn that cold start into a slow
// page instead of an error page.
const ATTEMPTS = 3;
const BACKOFF_MS = [500, 1500];
// A warm API answers in milliseconds; a sleeping one takes half a minute to wake.
// The first attempt stays short so the common case is fast, and the later ones are
// long enough to sit through a cold start instead of giving up on it.
const TIMEOUTS_MS = [5000, 20000, 25000];

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Server-side fetch of the menu, retried a couple of times before giving up.
 * Always fresh: the page is rendered per request, and caching can come later.
 */
export async function fetchMenu(): Promise<MenuCategory[]> {
  let lastError: unknown;

  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${apiBaseUrl()}/api/menu`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUTS_MS[attempt] ?? 25000),
      });

      if (!response.ok) {
        throw new Error(`The menu API answered with ${response.status}`);
      }

      const data = (await response.json()) as { categories: MenuCategory[] };
      return data.categories;
    } catch (error) {
      lastError = error;
      const backoff = BACKOFF_MS[attempt];
      if (backoff !== undefined) await sleep(backoff);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('The menu API is unreachable');
}
