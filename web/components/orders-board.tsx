'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { NewOrderAlert } from '@/components/new-order-alert';
import { formatClockTime, formatEgp, formatOrderTime } from '@/lib/format';
import { STATUS_LABELS, STATUS_STYLES } from '@/lib/order-status';
import type { StaffOrder } from '@/lib/types';

/** How often the board asks the server for a fresh list. */
const REFRESH_MS = 5_000;

const NEXT_ACTIONS: Record<string, { status: string; label: string }[]> = {
  pending: [
    { status: 'confirmed', label: 'تأكيد الطلب' },
    { status: 'cancelled', label: 'إلغاء' },
  ],
  confirmed: [
    { status: 'preparing', label: 'يبدأ التحضير' },
    { status: 'cancelled', label: 'إلغاء' },
  ],
  preparing: [
    { status: 'out_for_delivery', label: 'خرج للتوصيل' },
    { status: 'cancelled', label: 'إلغاء' },
  ],
  out_for_delivery: [
    { status: 'delivered', label: 'تم التسليم' },
    { status: 'cancelled', label: 'إلغاء' },
  ],
};

export function OrdersBoard({ orders }: { orders: StaffOrder[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  // A status change owns the screen while it runs: the timer stands down.
  const changing = useRef(false);
  const [refreshing, startRefresh] = useTransition();

  // The kitchen should see a new order without touching anything. The transition
  // tells us when a refresh has actually landed, so a slow one is never stacked on
  // top of itself, and a refresh never runs over a button that is being pressed.
  useEffect(() => {
    const timer = setInterval(() => {
      if (refreshing || changing.current) return;
      startRefresh(() => router.refresh());
    }, REFRESH_MS);

    return () => clearInterval(timer);
  }, [refreshing, router, startRefresh]);

  async function changeStatus(orderId: number, status: string) {
    changing.current = true;
    setBusyId(orderId);
    setError('');

    try {
      const response = await fetch(`/api/staff/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        setError('مش قادرين نغيّر حالة الطلب. جرّب تحدّث الصفحة.');
        return;
      }

      startRefresh(() => router.refresh());
    } catch {
      setError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      changing.current = false;
      setBusyId(null);
    }
  }

  const latestOrderId = orders.reduce((max, order) => Math.max(max, order.id), 0);

  if (orders.length === 0) {
    return (
      <div className="mt-5">
        <NewOrderAlert latestOrderId={latestOrderId} />
        <p className="rounded-sm bg-surface p-5 text-sm text-muted ring-1 ring-line">
          مفيش طلبات لسه. الصفحة بتحدّث نفسها كل ٥ ثواني.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      <NewOrderAlert latestOrderId={latestOrderId} />
      {error ? (
        <p className="rounded-xl bg-danger-bg p-3 text-sm font-semibold text-danger-fg ring-1 ring-danger-line">{error}</p>
      ) : null}

      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
          <header className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-muted">#{order.id}</span>
              <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[11px] font-bold text-muted">
                {order.number ? `رقم العميل #${order.number}` : 'ضيف'}
              </span>
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${STATUS_STYLES[order.status] ?? ''}`}>
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
          </header>

          <p className="mt-1 text-xs text-muted-2">
            {formatOrderTime(order.createdAt)}
            {order.confirmedAt ? ` · اتأكد ${formatClockTime(order.confirmedAt)}` : ''}
          </p>

          {order.flagReason ? (
            <p className="mt-2 rounded-lg bg-danger-bg px-2.5 py-1.5 text-xs font-bold text-danger-fg">
              نفس الرقم ده جه قبل كده باسم تاني
            </p>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-bold text-fg-soft">{order.customerName}</p>
              <a
                href={`tel:${order.phone}`}
                dir="ltr"
                className="mt-0.5 block text-lg font-black tracking-wide text-brand-text-strong"
              >
                {order.phone}
              </a>
            </div>
            <a
              href={`tel:${order.phone}`}
              className="shrink-0 rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white"
            >
              اتصل
            </a>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-muted">{order.address}</p>
          {order.notes ? <p className="mt-1 text-xs text-muted">ملاحظات: {order.notes}</p> : null}

          <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm text-fg-soft">
            {order.items.map((line) => (
              <li key={`${line.menuItemId}-${line.variantId}`} className="flex justify-between gap-3">
                <span>
                  {line.quantity} × {line.name}
                  {line.variantLabel ? ` — ${line.variantLabel}` : ''}
                </span>
                <span className="shrink-0 text-muted">{formatEgp(line.lineTotalEgp)}</span>
              </li>
            ))}
          </ul>

          <p className="mt-2 flex justify-between border-t border-line pt-2 text-sm font-black text-brand-deep-text">
            <span>الإجمالي</span>
            <span>{formatEgp(order.totalEgp)}</span>
          </p>

          {NEXT_ACTIONS[order.status]?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {NEXT_ACTIONS[order.status].map((action) => (
                <button
                  key={action.status}
                  type="button"
                  disabled={busyId === order.id}
                  onClick={() => changeStatus(order.id, action.status)}
                  className={
                    action.status === 'cancelled'
                      ? 'rounded-xl border border-line px-3.5 py-2 text-xs font-bold text-muted disabled:opacity-50'
                      : 'rounded-xl bg-brand-deep px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50'
                  }
                >
                  {action.label}
                </button>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
