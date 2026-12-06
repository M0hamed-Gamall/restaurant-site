'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function PasswordForm() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        setError(
          response.status === 403
            ? 'كلمة السر الحالية غلط.'
            : response.status === 400
              ? 'كلمة السر الجديدة لازم تكون ١٠ حروف على الأقل.'
              : 'مش قادرين نغيّر كلمة السر دلوقتي.',
        );
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setMessage('تم. باقي الأجهزة اتسجلت خروج.');
      router.refresh();
    } catch {
      setError('مش قادرين نوصل للسيرفر. جرّب تاني.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-3">
      <input
        required
        type="password"
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
        placeholder="كلمة السر الحالية"
        dir="ltr"
        autoComplete="current-password"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />
      <input
        required
        minLength={10}
        type="password"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        placeholder="كلمة السر الجديدة (١٠ حروف على الأقل)"
        dir="ltr"
        autoComplete="new-password"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />

      {error ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 ring-1 ring-red-200">{error}</p>
      ) : null}
      {message ? (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60"
      >
        {busy ? 'بنحفظ…' : 'احفظ كلمة السر'}
      </button>
    </form>
  );
}
