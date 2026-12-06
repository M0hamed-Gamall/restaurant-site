'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Keeps a page in step with the kitchen without the customer touching anything. */
export function AutoRefresh({ everyMs = 20000 }: { everyMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => router.refresh(), everyMs);
    return () => clearInterval(timer);
  }, [router, everyMs]);

  return null;
}
