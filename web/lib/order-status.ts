/** The words the restaurant uses for an order's state, in one place. */
export const STATUS_LABELS: Record<string, string> = {
  pending: 'جديد',
  confirmed: 'مؤكد',
  preparing: 'في التحضير',
  out_for_delivery: 'خرج للتوصيل',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

export const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900',
  confirmed: 'bg-sky-100 text-sky-900',
  preparing: 'bg-indigo-100 text-indigo-900',
  out_for_delivery: 'bg-purple-100 text-purple-900',
  delivered: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-stone-200 text-stone-700',
};

/**
 * What the customer is told, which is not how the kitchen talks: an order the
 * kitchen has not opened yet is "received", not "new".
 */
export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  pending: 'تم استلام الطلب',
  confirmed: 'قيد التحضير',
  preparing: 'قيد التحضير',
  out_for_delivery: 'في الطريق إليك',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
};

export function customerStatusLabel(status: string): string {
  return CUSTOMER_STATUS_LABELS[status] ?? statusLabel(status);
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}
