/**
 * How long the kitchen promises for delivery, counted from the moment it confirms
 * the order. Change this one number to change the promise everywhere: the wording,
 * the countdown and the point where it runs out all follow it.
 */
export const DELIVERY_WINDOW_MINUTES = 30;

const MS_PER_MINUTE = 60 * 1000;

export function deliveryWindowMs(): number {
  return DELIVERY_WINDOW_MINUTES * MS_PER_MINUTE;
}

/** Milliseconds left of the promise, never below zero. */
export function remainingMs(confirmedAt: string, now = Date.now()): number {
  const confirmed = new Date(confirmedAt).getTime();
  if (Number.isNaN(confirmed)) return 0;
  return Math.max(0, confirmed + deliveryWindowMs() - now);
}

/** mm:ss, so the customer can watch it move. */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(Math.max(0, ms) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** "نص ساعة" reads better than "30 دقيقة", but only while the promise is half an hour. */
export function deliveryWindowLabel(minutes = DELIVERY_WINDOW_MINUTES): string {
  if (minutes === 30) return 'نص ساعة';
  if (minutes === 60) return 'ساعة';
  if (minutes === 15) return 'ربع ساعة';
  return `${minutes} دقيقة`;
}
