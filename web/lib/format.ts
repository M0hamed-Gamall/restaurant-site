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
