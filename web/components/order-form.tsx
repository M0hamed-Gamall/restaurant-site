'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { DishPhoto } from '@/components/dish-photo';
import { clearSavedDetails, prefillFields, readSavedDetails, saveDetails } from '@/lib/customer-details';
import { dishPhotoFor } from '@/lib/dish-photos';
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

function Stepper({
  quantity,
  label,
  onChange,
}: {
  quantity: number;
  label: string;
  onChange: (delta: number) => void;
}) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(-1)}
        disabled={quantity === 0}
        aria-label={`قلل ${label}`}
        className="h-8 w-8 rounded-md border border-line text-lg leading-none text-muted transition hover:bg-surface-3 disabled:opacity-35"
      >
        −
      </button>
      <span className="w-6 text-center font-mono text-sm font-black text-fg">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(1)}
        aria-label={`زيد ${label}`}
        className="h-8 w-8 rounded-md bg-brand text-lg leading-none text-white transition hover:bg-brand-dark"
      >
        +
      </button>
    </span>
  );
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
      <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-ok-line bg-surface p-6">
        <p className="text-[11px] font-extrabold tracking-[0.3em] text-ok-fg">تم</p>
        <h2 className="display mt-2 text-3xl text-fg">تم استلام الطلب</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          هنكلمك على {phone} نأكد الطلب. أول ما المطبخ يبدأ التحضير هيظهرلك في طلباتي عدّاد بوقت
          التوصيل.
        </p>
        <p className="mt-3 text-sm text-fg-soft">
          {placedOrder.number ? (
            <>
              رقم طلبك <span className="font-mono font-black text-fg">#{placedOrder.number}</span> ·{' '}
            </>
          ) : null}
          الإجمالي <span className="font-black text-brand-text">{formatEgp(placedOrder.totalEgp)}</span>
        </p>
        <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-muted">
          {placedOrder.items.map((line) => (
            <li key={line.variantId} className="flex justify-between gap-3">
              <span>
                {line.quantity} × {line.name}
                {line.variantLabel ? ` — ${line.variantLabel}` : ''}
              </span>
              <span className="shrink-0 font-bold text-muted">{formatEgp(line.lineTotalEgp)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm leading-relaxed text-muted">الدفع كاش عند التسليم.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/" className="rounded-lg border-2 border-strong px-4 py-2.5 text-xs font-extrabold text-fg">
            رجوع للمنيو
          </Link>
          <Link href="/account/orders" className="rounded-lg bg-brand px-4 py-2.5 text-xs font-extrabold text-white">
            طلباتي
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-12 pb-32">
      {categories.map((category, index) => (
        <section key={category.slug} id={category.slug} className="scroll-mt-36">
          <div className="flex items-end justify-between gap-4 border-b-2 border-strong pb-2">
            <h2 className="display flex items-baseline gap-3 text-[clamp(1.4rem,3vw,2rem)] text-fg">
              <span className="text-xs font-extrabold tracking-[0.2em] text-muted-2">
                {String(index + 1).padStart(2, '0')}
              </span>
              {category.name}
            </h2>
            <span className="text-[11px] font-extrabold text-muted-2">{category.items.length} صنف</span>
          </div>

          {category.note ? (
            <p className="mt-3 rounded-xl bg-sun/25 px-3 py-2 text-xs font-bold text-fg-soft">{category.note}</p>
          ) : null}

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {category.items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="relative">
                  <DishPhoto
                    photo={dishPhotoFor(item.id, item.name, category.slug)}
                    name={item.name}
                    className="aspect-[16/9] w-full"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {item.isNew ? (
                    <span className="absolute right-3 top-3 rounded-sm bg-brand px-2 py-1 text-[10px] font-extrabold text-white">
                      جديد
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <h3 className="display text-lg leading-tight text-fg">{item.name}</h3>
                  {item.description ? (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted">{item.description}</p>
                  ) : null}

                  <ul className="mt-3 space-y-1.5">
                    {item.variants.map((variant) => {
                      const quantity = quantities[variant.id] ?? 0;
                      return (
                        <li
                          key={variant.id}
                          className={`flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 ring-1 transition ${
                            quantity > 0 ? 'bg-brand/5 ring-brand/30' : 'bg-surface-3 ring-line/60'
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[11px] font-bold text-muted">
                              {variant.label || 'سعر'}
                            </span>
                            <span className="block text-sm font-black text-brand-text">{formatEgp(variant.priceEgp)}</span>
                          </span>
                          <Stepper
                            quantity={quantity}
                            label={variantName(item, variant.label)}
                            onChange={(delta) => changeQuantity(variant.id, delta)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section>
        <div className="flex items-end justify-between gap-4 border-b-2 border-strong pb-2">
          <h2 className="display text-[clamp(1.4rem,3vw,2rem)] text-fg">بيانات التوصيل</h2>
          <span className="text-[11px] font-extrabold text-muted-2">الدفع كاش</span>
        </div>

        <div className="mt-4 space-y-3 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="الاسم"
              className="w-full rounded-lg border border-line px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="رقم الموبايل"
              inputMode="tel"
              dir="ltr"
              className="w-full rounded-lg border border-line px-4 py-3 text-start text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </div>
          <textarea
            required
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="العنوان بالتفصيل (الشارع، رقم العمارة، الدور، علامة مميزة)"
            rows={3}
            className="w-full rounded-lg border border-line px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="ملاحظات (اختياري)"
            rows={2}
            className="w-full rounded-lg border border-line px-4 py-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />

          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <p className="text-xs leading-relaxed text-muted">
              {hasSavedDetails
                ? 'حافظين الاسم والرقم والعنوان على الجهاز ده عشان تطلب أسرع.'
                : 'لو طلبت من الجهاز ده تاني، هنملا بياناتك لوحدنا.'}
            </p>
            {hasSavedDetails ? (
              <button
                type="button"
                onClick={forgetMyDetails}
                className="shrink-0 rounded-lg border border-line px-3 py-2 text-xs font-bold text-muted"
              >
                امسح بياناتي
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {status === 'error' ? (
        <p className="rounded-xl bg-danger-bg p-3 text-sm font-bold text-danger-fg ring-1 ring-danger-line">{errorMessage}</p>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[11px] font-bold text-muted">
              {pieces > 0 ? `${pieces} صنف في السلة` : 'السلة فاضية'}
            </p>
            <p className="text-xl font-black text-brand-text">{formatEgp(total)}</p>
          </div>
          <button
            type="submit"
            disabled={status === 'sending'}
            className="rounded-lg bg-brand px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {status === 'sending' ? 'بنرسل الطلب…' : 'أكد الطلب'}
          </button>
        </div>
      </div>
    </form>
  );
}
