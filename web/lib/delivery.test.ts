import { describe, expect, it } from 'vitest';
import { DELIVERY_WINDOW_MINUTES, deliveryWindowLabel, formatCountdown, remainingMs } from './delivery';

const CONFIRMED = '2026-12-06T08:00:00.000Z';

describe('the delivery countdown', () => {
  it('starts at the promise when the kitchen confirms', () => {
    const now = new Date(CONFIRMED).getTime();
    expect(remainingMs(CONFIRMED, now)).toBe(DELIVERY_WINDOW_MINUTES * 60 * 1000);
  });

  it('is already ten minutes down when the page is opened ten minutes later', () => {
    const now = new Date(CONFIRMED).getTime() + 10 * 60 * 1000;
    expect(remainingMs(CONFIRMED, now)).toBe((DELIVERY_WINDOW_MINUTES - 10) * 60 * 1000);
  });

  it('never goes below zero once the promise has run out', () => {
    const now = new Date(CONFIRMED).getTime() + 90 * 60 * 1000;
    expect(remainingMs(CONFIRMED, now)).toBe(0);
  });

  it('counts down as minutes and seconds', () => {
    expect(formatCountdown(29 * 60 * 1000 + 30 * 1000)).toBe('29:30');
    expect(formatCountdown(1000)).toBe('00:01');
    expect(formatCountdown(0)).toBe('00:00');
  });

  it('names the window the way people say it', () => {
    expect(deliveryWindowLabel()).toBe('نص ساعة');
    expect(deliveryWindowLabel(45)).toBe('45 دقيقة');
  });
});
