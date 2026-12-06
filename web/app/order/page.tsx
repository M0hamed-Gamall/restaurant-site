import Link from 'next/link';
import { CategoryNav } from '@/components/category-nav';
import { OrderForm } from '@/components/order-form';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { fetchMenu } from '@/lib/api';
import { customerUser } from '@/lib/customer-session';
import { formatEgp } from '@/lib/format';
import { isOpenAt } from '@/lib/hours';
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

  const open = isOpenAt(new Date(), RESTAURANT.hours);
  const prices = categories.flatMap((category) =>
    category.items.flatMap((item) => item.variants.map((variant) => variant.priceEgp)),
  );
  const cheapest = prices.length > 0 ? Math.min(...prices) : null;

  return (
    <>
      <SiteHeader />

      {open ? null : (
        <div className="bg-brand px-4 py-2.5 text-center text-xs font-extrabold text-white sm:text-sm">
          المطبخ مقفول دلوقتي · بنستقبل الأوردرات {OPENING_HOURS}
        </div>
      )}

      <header className="border-b border-stone-200 bg-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-4 py-7 sm:px-6 sm:py-9">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.35em] text-stone-400">المنيو · أوردر</p>
            <h1 className="display mt-2 pb-2 text-[clamp(2rem,5vw,3.25rem)] text-ink">
              اطلب <span className="text-brand">دلوقتي</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
              اختار الأصناف، اكتب بياناتك، وإحنا نتصل بك للتأكيد. الدفع كاش عند التسليم.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            {cheapest === null ? null : (
              <p className="rounded-lg bg-white px-3 py-2 text-xs font-extrabold text-stone-700 ring-1 ring-stone-200">
                الأصناف من <span className="text-brand">{formatEgp(cheapest)}</span>
              </p>
            )}
            <p className="text-xs font-bold text-stone-500">
              {customer ? (
                <Link href="/account/orders" className="text-brand-dark hover:underline">
                  طلباتي على حسابي
                </Link>
              ) : (
                <Link href="/account/login" className="text-brand-dark hover:underline">
                  عندك حساب؟ ادخل تشوف طلباتك
                </Link>
              )}
            </p>
          </div>
        </div>
      </header>

      {categories.length > 0 ? (
        <CategoryNav categories={categories.map(({ slug, name }) => ({ slug, name }))} />
      ) : null}

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {categories.length === 0 ? (
          <div className="my-10 rounded-2xl border border-stone-200 bg-white p-6">
            <p className="text-lg font-black text-ink">المنيو مش متاح دلوقتي، فمش قادرين نسجل طلبات.</p>
            <p className="mt-2 text-sm text-stone-600">
              جرّب بعد شوية، أو اتصل بينا على{' '}
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-black text-brand" dir="ltr">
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
