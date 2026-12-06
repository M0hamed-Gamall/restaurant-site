'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { formatEgp, formatOrderTime } from '@/lib/format';
import type { StaffOrder } from '@/lib/types';

const STATUS_LABELS: Record<string, string> = {
  pending: 'جديد',
  confirmed: 'مؤكد',
  preparing: 'في التحضير',
  out_for_delivery: 'خرج للتوصيل',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
};

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900',
  confirmed: 'bg-sky-100 text-sky-900',
  preparing: 'bg-indigo-100 text-indigo-900',
  out_for_delivery: 'bg-purple-100 text-purple-900',
  delivered: 'bg-emerald-100 text-emerald-900',
  cancelled: 'bg-stone-200 text-stone-700',
};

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

  // The kitchen should see a new order without touching anything.
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), 30_000);
    return () => clearInterval(timer);
  }, [router]);

  async function changeStatus(orderId: number, status: string) {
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

      router.refresh();
    } catch {
      setError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusyId(null);
    }
  }

  if (orders.length === 0) {
    return (
      <p className="mt-8 rounded-2xl bg-white p-5 text-sm text-stone-600 ring-1 ring-stone-200">
        مفيش طلبات لسه. الصفحة بتحدّث نفسها كل ٣٠ ثانية.
      </p>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {error ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 ring-1 ring-red-200">{error}</p>
      ) : null}

      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <header className="flex items-center justify-between gap-2">
            <span className="font-mono text-sm font-bold text-stone-500">#{order.id}</span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${STATUS_STYLES[order.status] ?? ''}`}>
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
          </header>

          <p className="mt-1 text-xs text-stone-400">{formatOrderTime(order.createdAt)}</p>

          {order.flagReason ? (
            <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-800">
              نفس الرقم ده جه قبل كده باسم تاني
            </p>
          ) : null}

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-bold text-stone-900">{order.customerName}</p>
              <a
                href={`tel:${order.phone}`}
                dir="ltr"
                className="mt-0.5 block text-lg font-black tracking-wide text-brand-dark"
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

          <p className="mt-2 text-sm leading-relaxed text-stone-600">{order.address}</p>
          {order.notes ? <p className="mt-1 text-xs text-stone-500">ملاحظات: {order.notes}</p> : null}

          <ul className="mt-3 space-y-1 border-t border-stone-100 pt-3 text-sm text-stone-700">
            {order.items.map((line) => (
              <li key={`${line.menuItemId}-${line.variantId}`} className="flex justify-between gap-3">
                <span>
                  {line.quantity} × {line.name}
                  {line.variantLabel ? ` — ${line.variantLabel}` : ''}
                </span>
                <span className="shrink-0 text-stone-500">{formatEgp(line.lineTotalEgp)}</span>
              </li>
            ))}
          </ul>

          <p className="mt-2 flex justify-between border-t border-stone-100 pt-2 text-sm font-black text-brand-deep">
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
                      ? 'rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-bold text-stone-600 disabled:opacity-50'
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
