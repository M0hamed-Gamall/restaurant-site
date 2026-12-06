/**
 * The headers the web app sends when it forwards an order to the API. A signed-in
 * customer's token rides along so the API can attach the order to their account;
 * a guest order travels without one and stays unlinked.
 */
export function orderHeaders(token: string | null): Record<string, string> {
  return {
    'content-type': 'application/json',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
  };
}
