'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const MIN_PASSWORD = 8;

export function CustomerRegisterForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < MIN_PASSWORD) {
      setError(`كلمة السر لازم تكون ${MIN_PASSWORD} حروف على الأقل.`);
      return;
    }
    if (password !== confirm) {
      setError('كلمتين السر مش زي بعض.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const response = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, phone, password }),
      });

      if (!response.ok) {
        setError(
          response.status === 409
            ? 'الرقم ده عليه حساب بالفعل. جرّب تدخل بيه.'
            : response.status === 429
              ? 'محاولات كتير من نفس الجهاز. استنى شوية وجرّب تاني.'
              : response.status === 400
                ? 'اتأكد من رقم الموبايل وكلمة السر وجرّب تاني.'
                : 'مش قادرين نعمل الحساب دلوقتي. جرّب تاني.',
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
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="اسمك"
        autoComplete="name"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />
      <input
        required
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="رقم الموبايل"
        inputMode="tel"
        dir="ltr"
        autoComplete="tel"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />
      <input
        required
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="كلمة السر"
        dir="ltr"
        autoComplete="new-password"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />
      <input
        required
        type="password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        placeholder="كلمة السر تاني"
        dir="ltr"
        autoComplete="new-password"
        className="w-full rounded-xl bg-white px-4 py-3 text-start text-sm ring-1 ring-stone-300 outline-none focus:ring-2 focus:ring-brand"
      />

      {error ? (
        <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800 ring-1 ring-red-200">{error}</p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-xl bg-brand px-4 py-3 text-sm font-extrabold text-white disabled:opacity-60"
      >
        {busy ? 'بنعمل الحساب…' : 'اعمل حساب'}
      </button>
    </form>
  );
}
