import Link from 'next/link';
import { OrderForm } from '@/components/order-form';
import { SiteFooter } from '@/components/site-footer';
import { fetchMenu } from '@/lib/api';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';
import type { MenuCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  let categories: MenuCategory[] = [];
  try {
    categories = await fetchMenu();
  } catch {
    categories = [];
  }

  return (
    <>
      <header className="bg-brand-deep text-white">
        <div className="mx-auto max-w-5xl px-4 pb-8 pt-6 sm:px-6">
          <Link href="/" className="text-sm font-bold text-sun">
            → رجوع للمنيو
          </Link>
          <h1 className="mt-3 text-3xl font-black">اطلب أوردر</h1>
          <p className="mt-2 text-sm text-white/80">
            اختار الأصناف، اكتب بياناتك، وإحنا نتصل بك للتأكيد. الدفع كاش عند التسليم.
          </p>
          <p className="mt-1 text-sm text-white/60">بنستقبل الطلبات {OPENING_HOURS}.</p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        {categories.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
            <p className="font-bold text-stone-900">المنيو مش متاح دلوقتي، فمش قادرين نسجل طلبات.</p>
            <p className="mt-2 text-sm text-stone-600">
              جرّب بعد شوية، أو اتصل بينا على{' '}
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-bold text-brand" dir="ltr">
                {RESTAURANT.phoneDisplay}
              </a>
              .
            </p>
          </div>
        ) : (
          <OrderForm categories={categories} />
        )}
      </main>

      <SiteFooter />
    </>
  );
}
