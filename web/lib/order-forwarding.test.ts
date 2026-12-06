import { describe, expect, it } from 'vitest';
import { orderHeaders } from './order-forwarding';

describe('order forwarding headers', () => {
  it('carries the customer session so the order lands on their account', () => {
    expect(orderHeaders('makani-token')).toEqual({
      'content-type': 'application/json',
      authorization: 'Bearer makani-token',
    });
  });

  it('sends a guest order with no authorization at all', () => {
    expect(orderHeaders(null)).toEqual({ 'content-type': 'application/json' });
  });
});
