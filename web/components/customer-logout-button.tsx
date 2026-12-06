'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CustomerLogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await fetch('/api/customer/logout', { method: 'POST' });
    } finally {
      router.replace('/account/login');
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      className="shrink-0 rounded-xl border border-white/30 px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
    >
      {busy ? '…' : 'خروج'}
    </button>
  );
}
