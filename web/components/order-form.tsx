'use client';

import { useMemo, useState } from 'react';
import { formatEgp } from '@/lib/format';
import type { MenuItem, Order } from '@/lib/types';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function OrderForm({ items }: { items: MenuItem[] }) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const chosen = useMemo(
    () => items.filter((item) => (quantities[item.id] ?? 0) > 0),
    [items, quantities],
  );

  const total = useMemo(
    () => chosen.reduce((sum, item) => sum + item.priceEgp * (quantities[item.id] ?? 0), 0),
    [chosen, quantities],
  );

  function changeQuantity(id: number, delta: number) {
    setQuantities((previous) => {
      const next = Math.min(20, Math.max(0, (previous[id] ?? 0) + delta));
      return { ...previous, [id]: next };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (chosen.length === 0) {
      setStatus('error');
      setErrorMessage('اختار طبق واحد على الأقل.');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          address,
          notes: notes.trim() ? notes : undefined,
          items: chosen.map((item) => ({ menuItemId: item.id, quantity: quantities[item.id] ?? 0 })),
        }),
      });

      const data = (await response.json()) as { order?: Order; message?: string };
      if (!response.ok || !data.order) {
        throw new Error(data.message ?? 'مش قادرين نسجل الطلب دلوقتي.');
      }

      setPlacedOrder(data.order);
      setStatus('sent');
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'حصلت مشكلة، جرّب تاني.');
    }
  }

  if (status === 'sent' && placedOrder) {
    return (
      <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5">
        <h2 className="text-lg font-bold text-green-900">وصلنا طلبك ✅</h2>
        <p className="mt-2 text-sm text-green-900">
          رقم الطلب: <span className="font-mono">{placedOrder.id}</span> · الإجمالي:{' '}
          <span className="font-semibold">{formatEgp(placedOrder.totalEgp)}</span>
        </p>
        <p className="mt-2 text-sm text-green-800">
          هنتصل بك على {phone} لتأكيد الطلب. الدفع كاش عند التسليم.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-8">
      <section>
        <h2 className="mb-3 text-lg font-bold text-stone-800">١. اختار الأطباق</h2>
        <ul className="space-y-2">
          {items.map((item) => {
            const quantity = quantities[item.id] ?? 0;
            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-3"
              >
                <div>
                  <p className="font-semibold text-stone-900">{item.name}</p>
                  <p className="text-sm text-stone-500">{formatEgp(item.priceEgp)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, -1)}
                    className="h-8 w-8 rounded-lg border border-stone-300 text-lg leading-none text-stone-700"
                    aria-label={`قلل ${item.name}`}
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-mono">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, 1)}
                    className="h-8 w-8 rounded-lg border border-stone-300 text-lg leading-none text-stone-700"
                    aria-label={`زيد ${item.name}`}
                  >
                    +
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-stone-800">٢. بيانات التوصيل</h2>
        <div className="space-y-3">
          <input
            required
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="الاسم"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
          />
          <input
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="رقم الموبايل"
            inputMode="tel"
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
          />
          <textarea
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="العنوان بالتفصيل (الشارع، رقم العمارة، الدور، علامة مميزة)"
            rows={3}
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
          />
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="ملاحظات (اختياري)"
            rows={2}
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
          />
        </div>
      </section>

      {status === 'error' ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{errorMessage}</p>
      ) : null}

      <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4">
        <div>
          <p className="text-sm text-stone-500">الإجمالي</p>
          <p className="text-xl font-bold text-stone-900">{formatEgp(total)}</p>
        </div>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
        >
          {status === 'sending' ? 'بنرسل الطلب…' : 'أكد الطلب'}
        </button>
      </div>
    </form>
  );
}
