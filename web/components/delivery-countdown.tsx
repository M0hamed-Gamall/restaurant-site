'use client';

import { useEffect, useState } from 'react';
import { deliveryWindowLabel, formatCountdown, remainingMs } from '@/lib/delivery';

/**
 * The delivery promise, ticking. It counts from the moment the kitchen confirmed
 * the order, so coming back to the page later shows the real time left rather than
 * starting over.
 */
export function DeliveryCountdown({ confirmedAt }: { confirmedAt: string }) {
  const [left, setLeft] = useState(() => remainingMs(confirmedAt));

  useEffect(() => {
    setLeft(remainingMs(confirmedAt));
    const timer = setInterval(() => setLeft(remainingMs(confirmedAt)), 1000);
    return () => clearInterval(timer);
  }, [confirmedAt]);

  if (left <= 0) {
    return (
      <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs font-bold text-stone-600 ring-1 ring-stone-200">
        خرجنا عن الوقت المتوقع — المطبخ لسه بيجهز طلبك، ولو اتأخر هنكلمك.
      </p>
    );
  }

  return (
    <p className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-brand/5 px-3 py-2 text-xs font-bold text-brand-deep ring-1 ring-brand/20">
      <span>هيوصل خلال {deliveryWindowLabel()}</span>
      <span className="font-mono text-sm font-black tabular-nums" dir="ltr">
        {formatCountdown(left)}
      </span>
    </p>
  );
}
