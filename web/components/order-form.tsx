'use client';

import { useEffect, useMemo, useState } from 'react';
import { clearSavedDetails, prefillFields, readSavedDetails, saveDetails } from '@/lib/customer-details';
import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem, Order } from '@/lib/types';

type Status = 'idle' | 'sending' | 'sent' | 'error';

type ChosenLine = {
  variantId: number;
  quantity: number;
  item: MenuItem;
  label: string;
  priceEgp: number;
};

function variantName(item: MenuItem, label: string): string {
  return label ? `${item.name} — ${label}` : item.name;
}

function deviceStorage(): Storage | null {
  return typeof window === 'undefined' ? null : window.localStorage;
}

export function OrderForm({
  categories,
  accountPhone = null,
}: {
  categories: MenuCategory[];
  accountPhone?: string | null;
}) {
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [hasSavedDetails, setHasSavedDetails] = useState(false);

  // Someone ordering from the same phone twice should not retype their address.
  useEffect(() => {
    const saved = readSavedDetails(deviceStorage());
    setHasSavedDetails(saved !== null);

    const fields = prefillFields(saved, accountPhone);
    setCustomerName(fields.customerName);
    setPhone(fields.phone);
    setAddress(fields.address);
  }, [accountPhone]);

  function forgetMyDetails() {
    clearSavedDetails(deviceStorage());
    setHasSavedDetails(false);

    const fields = prefillFields(null, accountPhone);
    setCustomerName(fields.customerName);
    setPhone(fields.phone);
    setAddress(fields.address);
  }

  const chosen = useMemo<ChosenLine[]>(() => {
    const lines: ChosenLine[] = [];
    for (const category of categories) {
      for (const item of category.items) {
        for (const variant of item.variants) {
          const quantity = quantities[variant.id] ?? 0;
          if (quantity > 0) {
            lines.push({
              variantId: variant.id,
              quantity,
              item,
              label: variant.label,
              priceEgp: variant.priceEgp,
            });
          }
        }
      }
    }
    return lines;
  }, [categories, quantities]);

  const total = chosen.reduce((sum, line) => sum + line.priceEgp * line.quantity, 0);
  const pieces = chosen.reduce((sum, line) => sum + line.quantity, 0);

  function changeQuantity(variantId: number, delta: number) {
    setQuantities((previous) => {
      const next = Math.min(20, Math.max(0, (previous[variantId] ?? 0) + delta));
      return { ...previous, [variantId]: next };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (chosen.length === 0) {
      setStatus('error');
      setErrorMessage('اختار صنف واحد على الأقل.');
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
          items: chosen.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
        }),
      });

      const data = (await response.json()) as { order?: Order; message?: string };
      if (!response.ok || !data.order) {
        throw new Error(data.message ?? 'مش قادرين نسجل الطلب دلوقتي.');
      }

      // Only the delivery details are remembered, and only on this device.
      saveDetails(deviceStorage(), { name: customerName, phone, address });
      setHasSavedDetails(true);
      setPlacedOrder(data.order);
      setStatus('sent');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'حصلت مشكلة، جرّب تاني.');
    }
  }

  if (status === 'sent' && placedOrder) {
    return (
      <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-emerald-200">
        <h2 className="text-lg font-black text-emerald-800">وصلنا طلبك</h2>
        <p className="mt-2 text-sm text-stone-700">
          رقم الطلب <span className="font-mono font-bold">{placedOrder.id}</span> · الإجمالي{' '}
          <span className="font-bold">{formatEgp(placedOrder.totalEgp)}</span>
        </p>
        <ul className="mt-3 space-y-1 text-sm text-stone-600">
          {placedOrder.items.map((line) => (
            <li key={line.variantId}>
              {line.name}
              {line.variantLabel ? ` — ${line.variantLabel}` : ''} × {line.quantity}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-stone-600">
          هنتصل بك على {phone} لتأكيد الطلب. الدفع كاش عند التسليم.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-8 pb-28">
      <section>
        <h2 className="text-lg font-black text-brand-deep">١. اختار الأصناف</h2>

        <div className="mt-3 space-y-6">
          {categories.map((category) => (
            <div key={category.slug}>
              <h3 className="mb-2 text-sm font-extrabold text-stone-500">{category.name}</h3>
              <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200/80">
                {category.items.map((item) => (
                  <li key={item.id} className="px-3 py-3">
                    <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
                      {item.name}
                      {item.isNew ? (
                        <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] font-extrabold text-brand-deep">
                          جديد
                        </span>
                      ) : null}
                    </p>

                    <ul className="mt-2 space-y-1.5">
                      {item.variants.map((variant) => {
                        const quantity = quantities[variant.id] ?? 0;
                        return (
                          <li
                            key={variant.id}
                            className="flex items-center justify-between gap-3 rounded-xl bg-stone-50 px-3 py-2"
                          >
                            <span className="text-sm text-stone-700">
                              {variant.label ? (
                                <span className="font-semibold text-stone-800">{variant.label}</span>
                              ) : null}
                              <span className={variant.label ? 'ms-2 font-bold text-brand-dark' : 'font-bold text-brand-dark'}>
                                {formatEgp(variant.priceEgp)}
                              </span>
                            </span>

                            <span className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => changeQuantity(variant.id, -1)}
                                className="h-8 w-8 rounded-lg bg-white text-lg leading-none text-stone-700 ring-1 ring-stone-300"
                                aria-label={`قلل ${variantName(item, variant.label)}`}
                              >
                                −
                              </button>
                              <span className="w-6 text-center font-mono text-sm font-bold">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeQuantity(variant.id, 1)}
                                className="h-8 w-8 rounded-lg bg-brand text-lg leading-none text-white"
                                aria-label={`زيد ${variantName(item, variant.label)}`}
                              >
                                +
                              </button>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-black text-brand-deep">٢. بيانات التوصيل</h2>
        <div className="mt-3 space-y-3">
          <input
            required
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            placeholder="الاسم"
            className="w-full rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
          />
          <input
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="رقم الموبايل"
            inputMode="tel"
            dir="ltr"
            className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
          />
          <textarea
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="العنوان بالتفصيل (الشارع، رقم العمارة، الدور، علامة مميزة)"
            rows={3}
            className="w-full rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
          />
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="ملاحظات (اختياري)"
            rows={2}
            className="w-full rounded-xl bg-white px-4 py-3 text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-stone-500">
              {hasSavedDetails
                ? 'حافظين الاسم والرقم والعنوان على الجهاز ده عشان تطلب أسرع.'
                : 'لو طلبت من الجهاز ده تاني، هنملا بياناتك لوحدنا.'}
            </p>
            {hasSavedDetails ? (
              <button
                type="button"
                onClick={forgetMyDetails}
                className="shrink-0 rounded-xl border border-stone-300 px-3 py-2 text-xs font-bold text-stone-600"
              >
                امسح بياناتي
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {status === 'error' ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 ring-1 ring-red-200">
          {errorMessage}
        </p>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-3 py-2.5 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold text-stone-500">
              {pieces > 0 ? `${pieces} صنف في السلة` : 'السلة فاضية'}
            </p>
            <p className="text-lg font-black text-brand-deep">{formatEgp(total)}</p>
          </div>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="rounded-xl bg-brand px-6 py-3 text-sm font-extrabold text-white disabled:opacity-60"
          >
            {status === 'sending' ? 'بنرسل الطلب…' : 'أكد الطلب'}
          </button>
        </div>
      </div>
    </form>
  );
}
