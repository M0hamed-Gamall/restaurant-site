import Link from 'next/link';
import { OrderForm } from '@/components/order-form';
import { SiteFooter } from '@/components/site-footer';
import { fetchMenu } from '@/lib/api';
import { customerUser } from '@/lib/customer-session';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';
import type { MenuCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  const customer = await customerUser();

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
          <p className="mt-3 text-xs font-bold">
            {customer ? (
              <Link href="/account/orders" className="text-sun">
                طلباتي على حسابي
              </Link>
            ) : (
              <Link href="/account/login" className="text-sun">
                عندك حساب؟ ادخل تشوف طلباتك
              </Link>
            )}
          </p>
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
          <OrderForm categories={categories} accountPhone={customer?.phone ?? null} />
        )}
      </main>

      <SiteFooter />
    </>
  );
}
