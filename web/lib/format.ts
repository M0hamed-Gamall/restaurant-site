const egpFormatter = new Intl.NumberFormat('ar-EG', {
  style: 'currency',
  currency: 'EGP',
  numberingSystem: 'latn',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Prices are stored in EGP. Show them the way a customer in Egypt expects. */
export function formatEgp(amount: number): string {
  return egpFormatter.format(amount);
}

const cairoTimeFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

const cairoDayFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo',
  day: 'numeric',
  month: 'long',
});

const cairoDayYearFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/** YYYY-MM-DD in the restaurant's timezone, for "is this the same day" checks. */
const cairoDayKey = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Order times are shown in the restaurant's own timezone, never the server's.
 * Today's orders say النهاردة; anything older gets the month by name, because a
 * bare 12/06 reads as 12 June to anyone here.
 */
export function formatOrderTime(iso: string, now: Date = new Date()): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return '';

  const time = cairoTimeFormatter.format(at);
  const dayKey = cairoDayKey.format(at);
  if (dayKey === cairoDayKey.format(now)) return `النهاردة ${time}`;

  const formatter = dayKey.slice(0, 4) === cairoDayKey.format(now).slice(0, 4) ? cairoDayFormatter : cairoDayYearFormatter;
  return `${formatter.format(at)}، ${time}`;
}

/** Just the clock time, for "confirmed at 8:31" on the staff board. */
export function formatClockTime(iso: string): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return '';
  return cairoTimeFormatter.format(at);
}

/**
 * How many orders still need work, in the Arabic a shift leader would actually say.
 * Arabic changes the noun with the count, so this is not just a number glued to a word.
 */
export function ordersOpenLabel(open: number, total: number): string {
  const of = `من ${total}`;
  if (open === 0) return `مفيش طلبات شغّالة ${of}`;
  if (open === 1) return `طلب واحد شغّال ${of}`;
  if (open === 2) return `طلبين شغّالين ${of}`;
  if (open <= 10) return `${open} طلبات شغّالة ${of}`;
  return `${open} طلب شغّال ${of}`;
}
