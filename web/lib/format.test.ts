import { describe, expect, it } from 'vitest';
import { formatEgp, formatOrderTime, ordersOpenLabel } from './format';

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

describe('formatOrderTime', () => {
  // Midday in Cairo on 6 December 2026.
  const now = new Date('2026-12-06T12:00:00+02:00');

  it('says النهاردة for an order from earlier the same day', () => {
    const formatted = formatOrderTime('2026-12-06T05:25:00+02:00', now);
    expect(formatted).toContain('النهاردة');
    expect(formatted).toContain('05:25');
  });

  it('names the month for an older order instead of a slash date', () => {
    const formatted = formatOrderTime('2026-11-05T18:30:00+02:00', now);
    expect(formatted).toContain('نوفمبر');
    expect(formatted).not.toContain('/');
  });

  it('adds the year once the order is from another year', () => {
    expect(formatOrderTime('2025-12-31T23:10:00+02:00', now)).toContain('2025');
  });

  it('uses the Cairo day, not the server day, to decide what today is', () => {
    // 23:30 UTC on the 5th is 01:30 on the 6th in Cairo.
    expect(formatOrderTime('2026-12-05T23:30:00Z', now)).toContain('النهاردة');
  });

  it('returns nothing for a value that is not a date', () => {
    expect(formatOrderTime('not a date', now)).toBe('');
  });
});

describe('ordersOpenLabel', () => {
  it('uses the plural the count calls for', () => {
    expect(ordersOpenLabel(3, 4)).toBe('3 طلبات شغّالة من 4');
    expect(ordersOpenLabel(2, 4)).toBe('طلبين شغّالين من 4');
    expect(ordersOpenLabel(1, 4)).toBe('طلب واحد شغّال من 4');
    expect(ordersOpenLabel(11, 12)).toBe('11 طلب شغّال من 12');
  });

  it('says so plainly when nothing is open', () => {
    expect(ordersOpenLabel(0, 4)).toBe('مفيش طلبات شغّالة من 4');
  });
});
