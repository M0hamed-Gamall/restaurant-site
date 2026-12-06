export type OpeningHours = {
  /** Local wall-clock time the kitchen opens, as HH:MM. */
  opensAt: string;
  /** Local wall-clock time it closes, as HH:MM. A closing time before the opening time means it runs past midnight. */
  closesAt: string;
  timeZone: string;
};

function toMinutes(value: string): number {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}

/** The time of day in the restaurant's own timezone, in minutes from midnight. */
export function minutesOfDayIn(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0');
  return hour * 60 + minute;
}

/** True when the kitchen is taking orders at that moment. */
export function isOpenAt(date: Date, hours: OpeningHours): boolean {
  const now = minutesOfDayIn(date, hours.timeZone);
  const opens = toMinutes(hours.opensAt);
  const closes = toMinutes(hours.closesAt);

  if (opens === closes) return true;
  // 14:30 until 02:00 crosses midnight, so "open" wraps around the day.
  return closes > opens ? now >= opens && now < closes : now >= opens || now < closes;
}
