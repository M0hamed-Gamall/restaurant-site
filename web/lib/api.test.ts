import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchMenu } from './api';

const menuBody = {
  categories: [
    {
      id: 1,
      slug: 'sandwiches',
      name: 'سندوتشات',
      note: '',
      items: [
        {
          id: 1,
          name: 'كشري',
          description: '',
          isNew: false,
          variants: [{ id: 7, label: '', priceEgp: 60 }],
        },
      ],
    },
  ],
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

    const categories = await request;
    expect(categories).toHaveLength(1);
    expect(categories[0].items[0].variants[0].priceEgp).toBe(60);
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
