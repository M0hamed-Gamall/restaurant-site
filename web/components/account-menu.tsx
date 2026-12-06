'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export type AccountUser = { name: string | null; phone: string | null };

/**
 * The account corner of the nav. Signed out it offers the two doors into an
 * account; signed in it shows the customer's name, leads to their orders and
 * closes the session without a page reload.
 */
export function AccountMenu({ user }: { user: AccountUser | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function onPointer(event: MouseEvent) {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // A route change means the menu did its job.
  useEffect(() => setOpen(false), [pathname]);

  if (!user) {
    return (
      <div className="flex items-center gap-1 sm:gap-2">
        <Link
          href="/account/login"
          className="whitespace-nowrap rounded-lg px-1.5 py-2 text-[11px] font-extrabold text-stone-700 transition hover:text-brand sm:px-2 sm:text-sm"
        >
          دخول
        </Link>
        <Link
          href="/account/register"
          className="whitespace-nowrap rounded-lg border border-stone-300 px-2 py-2 text-[11px] font-extrabold text-brand-dark transition hover:border-brand hover:text-brand sm:px-2.5 sm:text-sm"
        >
          حساب جديد
        </Link>
      </div>
    );
  }

  const name = user.name?.trim() || user.phone || 'حسابي';
  const initial = name.trim().charAt(0);

  async function signOut() {
    setBusy(true);
    try {
      await fetch('/api/customer/logout', { method: 'POST' });
    } finally {
      setOpen(false);
      setBusy(false);
      if (pathname.startsWith('/account')) router.push('/');
      router.refresh();
    }
  }

  return (
    <div ref={box} className="relative">
      <div className="flex items-center rounded-full bg-stone-100 pe-0.5 ps-0.5">
        <Link
          href="/account/orders"
          className="flex items-center gap-1.5 rounded-full py-1 pe-1.5 ps-1 transition hover:bg-stone-200/70"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-deep text-[10px] font-black text-white sm:h-7 sm:w-7 sm:text-[11px]">
            {initial}
          </span>
          <span className="max-w-[74px] truncate text-[11px] font-extrabold text-ink sm:max-w-none sm:text-sm">
            {name}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="خيارات الحساب"
          className="rounded-full p-1.5 text-stone-500 transition hover:text-ink"
        >
          <svg viewBox="0 0 20 20" className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 8l5 5 5-5" />
          </svg>
        </button>
      </div>

      {open ? (
        <div className="absolute end-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_18px_40px_-18px_rgba(14,14,14,0.45)]">
          <div className="border-b border-stone-100 px-4 py-3">
            <p className="truncate text-sm font-extrabold text-ink">{name}</p>
            {user.phone ? (
              <p className="mt-0.5 text-xs text-stone-500" dir="ltr">
                {user.phone}
              </p>
            ) : null}
          </div>
          <Link
            href="/account/orders"
            className="block px-4 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-50 hover:text-ink"
          >
            طلباتي
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={busy}
            aria-label="خروج من الحساب"
            className="block w-full px-4 py-3 text-start text-sm font-bold text-brand-dark transition hover:bg-red-50 disabled:opacity-60"
          >
            {busy ? 'بنخرج…' : 'خروج'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
