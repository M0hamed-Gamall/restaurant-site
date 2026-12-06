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

const dateTimeFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  timeZone: 'Africa/Cairo',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});

/** Order times are shown in the restaurant's own timezone, never the server's. */
export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}
