import Link from 'next/link';
import { CategoryNav } from '@/components/category-nav';
import { FeaturedPicks, pickDishes } from '@/components/featured-picks';
import { Hero } from '@/components/hero';
import { MenuList } from '@/components/menu-list';
import { OrderBar } from '@/components/order-bar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { TrustBar } from '@/components/trust-bar';
import { fetchMenu } from '@/lib/api';
import { RESTAURANT } from '@/lib/restaurant';
import type { MenuCategory } from '@/lib/types';

// The page asks the API on every request, so the menu is never stale.
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let categories: MenuCategory[] = [];
  let menuUnavailable = false;

  try {
    categories = await fetchMenu();
  } catch {
    menuUnavailable = true;
  }

  const itemCount = categories.reduce((sum, category) => sum + category.items.length, 0);
  const picks = pickDishes(categories);

  return (
    <>
      <SiteHeader />

      <Hero itemCount={itemCount} />
      <TrustBar />

      {categories.length > 0 ? (
        <CategoryNav categories={categories.map(({ slug, name }) => ({ slug, name }))} />
      ) : null}

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {menuUnavailable ? (
          <div className="my-12 rounded-2xl border border-line bg-surface p-6">
            <p className="text-lg font-black text-fg">المنيو مش راضي يفتح دلوقتي.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              جرّب تحدّث الصفحة بعد شوية، أو اتصل بينا على{' '}
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-black text-brand-text" dir="ltr">
                {RESTAURANT.phoneDisplay}
              </a>{' '}
              ونقولك المتاح.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <p className="my-12 rounded-2xl border border-line bg-surface p-6 text-sm text-muted">
            المنيو بيتحدّث دلوقتي. جرّب تحدّث الصفحة كمان شوية.
          </p>
        ) : (
          <div className="space-y-12 py-10 sm:space-y-16 sm:py-14">
            <FeaturedPicks picks={picks} />

            <section id="menu" className="scroll-mt-32">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] font-extrabold tracking-[0.3em] text-muted-2">المنيو كله</p>
                  <h2 className="display mt-2 pb-1 text-[clamp(1.75rem,4vw,2.75rem)] text-fg">
                    الأصناف <span className="text-brand-text">والأسعار</span>
                  </h2>
                </div>
                <Link
                  href="/order"
                  className="rounded-lg bg-brand px-5 py-3 text-xs font-extrabold text-white transition hover:bg-brand-dark"
                >
                  اطلب من المنيو
                </Link>
              </div>

              <p className="mt-4 text-xs font-bold text-muted">
                الأسعار بالجنيه المصري. الطلب يوصلك لحد الباب، والدفع كاش لما تستلم.
              </p>

              <MenuList categories={categories} />
            </section>
          </div>
        )}
      </main>

      <SiteFooter />
      <OrderBar />
    </>
  );
}
