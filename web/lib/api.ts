import type { MenuItem } from './types';

/** Where the API lives. Inside Docker Compose this is http://api:4000. */
export function apiBaseUrl(): string {
  return process.env.API_URL ?? 'http://localhost:4000';
}

/**
 * Server-side fetch of the menu. Always fresh: the page is rendered per request,
 * and caching can be added later once the menu stops changing.
 */
export async function fetchMenu(): Promise<MenuItem[]> {
  const response = await fetch(`${apiBaseUrl()}/api/menu`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`The menu API answered with ${response.status}`);
  }

  const data = (await response.json()) as { items: MenuItem[] };
  return data.items;
}
