import Link from 'next/link';
import { OrderForm } from '@/components/order-form';
import { fetchMenu } from '@/lib/api';
import { OPENING_HOURS } from '@/lib/restaurant';
import type { MenuItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  let items: MenuItem[] = [];
  try {
    items = await fetchMenu();
  } catch {
    items = [];
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24">
      <header className="pt-12">
        <Link href="/" className="text-sm font-semibold text-amber-700">
          ← رجوع للمنيو
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-stone-900">اطلب أوردر</h1>
        <p className="mt-2 text-sm text-stone-600">
          اكتب بياناتك واختار الأطباق. الدفع كاش عند التسليم.
        </p>
        <p className="mt-1 text-sm text-stone-600">بنستقبل الطلبات {OPENING_HOURS}.</p>
      </header>

      {items.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
          المنيو مش متاح دلوقتي، فمش قادرين نستقبل طلبات. جرّب بعد شوية.
        </p>
      ) : (
        <OrderForm items={items} />
      )}
    </main>
  );
}
