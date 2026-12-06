import { describe, expect, it } from 'vitest';
import { isOpenAt, minutesOfDayIn } from './hours';
import { RESTAURANT } from './restaurant';

const hours = RESTAURANT.hours;

// Cairo is two hours ahead of UTC in winter, which is when these dates fall.
const utc = (iso: string) => new Date(iso);

describe('minutesOfDayIn', () => {
  it('reads the clock in the restaurant timezone, not the server one', () => {
    expect(minutesOfDayIn(utc('2026-12-06T12:00:00Z'), 'Africa/Cairo')).toBe(14 * 60);
    expect(minutesOfDayIn(utc('2026-12-06T23:30:00Z'), 'Africa/Cairo')).toBe(1 * 60 + 30);
  });
});

describe('isOpenAt', () => {
  it('is open in the evening', () => {
    expect(isOpenAt(utc('2026-12-06T13:00:00Z'), hours)).toBe(true); // 15:00 in Cairo
    expect(isOpenAt(utc('2026-12-06T20:00:00Z'), hours)).toBe(true); // 22:00
  });

  it('is open after midnight, until two', () => {
    expect(isOpenAt(utc('2026-12-06T23:30:00Z'), hours)).toBe(true); // 01:30
    expect(isOpenAt(utc('2026-12-07T00:30:00Z'), hours)).toBe(false); // 02:30, closed
  });

  it('is closed in the morning and just before opening', () => {
    expect(isOpenAt(utc('2026-12-06T06:00:00Z'), hours)).toBe(false); // 08:00
    expect(isOpenAt(utc('2026-12-06T12:29:00Z'), hours)).toBe(false); // 14:29
  });

  it('opens on the dot', () => {
    expect(isOpenAt(utc('2026-12-06T12:30:00Z'), hours)).toBe(true); // 14:30
  });
});
