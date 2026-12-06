import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchMenu } from './api';

const menuBody = {
  items: [{ id: 1, name: 'كشري', description: '', priceEgp: 60, category: 'سندوتشات', isAvailable: true }],
};

function okResponse(body: unknown): Response {
  return { ok: true, status: 200, json: async () => body } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('fetchMenu', () => {
  it('retries after a failed attempt and returns the menu once the API answers', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('connect ECONNREFUSED'))
      .mockResolvedValueOnce(okResponse(menuBody));
    vi.stubGlobal('fetch', fetchMock);
    vi.useFakeTimers();

    const request = fetchMenu();
    await vi.advanceTimersByTimeAsync(1000);

    await expect(request).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gives up after three attempts and reports the failure', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('API is down'));
    vi.stubGlobal('fetch', fetchMock);
    vi.useFakeTimers();

    const request = fetchMenu();
    const assertion = expect(request).rejects.toThrow('API is down');
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;

    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
