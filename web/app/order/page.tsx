import Link from 'next/link';
import { CategoryNav } from '@/components/category-nav';
import { OrderForm } from '@/components/order-form';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { fetchMenu } from '@/lib/api';
import { customerUser } from '@/lib/customer-session';
import { formatEgp } from '@/lib/format';
import { isOpenAt } from '@/lib/hours';
import { ORDER_INTRO } from '@/lib/order-intro';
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

      <header className="border-b border-line bg-cream">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-9">
          <p className="text-[11px] font-extrabold tracking-[0.35em] text-muted-2">{ORDER_INTRO.eyebrow}</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h1 className="display mt-2 pb-2 text-[clamp(2rem,5vw,3.25rem)] text-fg">
              اطلب <span className="text-brand-text">دلوقتي</span>
            </h1>
            {ORDER_INTRO.showPriceBadge || ORDER_INTRO.showAccountLine ? (
              <div className="flex flex-col items-start gap-2 sm:items-end">
                {ORDER_INTRO.showPriceBadge && cheapest !== null ? (
                  <p className="rounded-lg bg-surface px-3 py-2 text-xs font-extrabold text-fg-soft ring-1 ring-line">
                    {ORDER_INTRO.priceBadgePrefix}{' '}
                    <span className="text-brand-text">{formatEgp(cheapest)}</span>
                  </p>
                ) : null}
                {ORDER_INTRO.showAccountLine ? (
                  <p className="text-xs font-bold text-muted">
                    {customer ? (
                      <Link href="/account/orders" className="text-brand-text-strong hover:underline">
                        {ORDER_INTRO.accountSignedIn}
                      </Link>
                    ) : (
                      <Link href="/account/login" className="text-brand-text-strong hover:underline">
                        {ORDER_INTRO.accountSignedOut}
                      </Link>
                    )}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
          {ORDER_INTRO.showParagraph ? (
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{ORDER_INTRO.paragraph}</p>
          ) : null}
        </div>
      </header>

      {categories.length > 0 ? (
        <CategoryNav categories={categories.map(({ slug, name }) => ({ slug, name }))} />
      ) : null}

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {categories.length === 0 ? (
          <div className="my-10 rounded-2xl border border-line bg-surface p-6">
            <p className="text-lg font-black text-fg">المنيو مش متاح دلوقتي، فمش قادرين نسجل طلبات.</p>
            <p className="mt-2 text-sm text-muted">
              جرّب بعد شوية، أو اتصل بينا على{' '}
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-black text-brand-text" dir="ltr">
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
