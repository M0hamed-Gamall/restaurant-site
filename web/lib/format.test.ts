import { describe, expect, it } from 'vitest';
import { formatEgp } from './format';

describe('formatEgp', () => {
  it('keeps latin digits and adds the Egyptian pound', () => {
    const formatted = formatEgp(150.5);
    expect(formatted).toMatch(/150/);
    expect(formatted).toMatch(/ج\.م/);
  });

  it('does not add pointless decimals to whole amounts', () => {
    expect(formatEgp(60)).not.toMatch(/[.,]00/);
  });
});
