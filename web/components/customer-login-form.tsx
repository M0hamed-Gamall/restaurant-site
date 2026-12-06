'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CustomerLoginForm() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/customer/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });

      if (!response.ok) {
        setError(
          response.status === 429
            ? 'محاولات كتير من نفس الجهاز. استنى ربع ساعة وجرّب تاني.'
            : response.status === 401
              ? 'الرقم أو كلمة السر غلط.'
              : 'مش قادرين نسجّل الدخول دلوقتي. جرّب تاني.',
        );
        return;
      }

      router.replace('/account/orders');
      router.refresh();
    } catch {
      setError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3">
      <input
        required
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="رقم الموبايل"
        inputMode="tel"
        dir="ltr"
        autoComplete="tel"
        className="w-full rounded-xl bg-surface px-4 py-3 text-start text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-brand"
      />
      <input
        required
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="كلمة السر"
        dir="ltr"
        autoComplete="current-password"
        className="w-full rounded-xl bg-surface px-4 py-3 text-start text-sm ring-1 ring-line outline-none focus:ring-2 focus:ring-brand"
      />

      {error ? (
        <p className="rounded-xl bg-danger-bg p-3 text-sm font-semibold text-danger-fg ring-1 ring-danger-line">{error}</p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60"
      >
        {busy ? 'بنعمل دخول…' : 'دخول'}
      </button>
    </form>
  );
}
