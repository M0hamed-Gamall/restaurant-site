import { CategoryNav } from '@/components/category-nav';
import { MenuList } from '@/components/menu-list';
import { OrderBar } from '@/components/order-bar';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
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

  return (
    <>
      <SiteHeader />

      {menuUnavailable ? (
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-10 sm:px-6">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-stone-200">
            <p className="font-bold text-stone-900">المنيو مش راضي يفتح دلوقتي.</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              جرّب تحدّث الصفحة بعد شوية، أو اتصل بينا على{' '}
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-bold text-brand" dir="ltr">
                {RESTAURANT.phoneDisplay}
              </a>{' '}
              ونقولك المتاح.
            </p>
          </div>
        </main>
      ) : categories.length === 0 ? (
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-10 sm:px-6">
          <p className="rounded-2xl bg-white p-5 text-sm text-stone-600 ring-1 ring-stone-200">
            المنيو بيتحدّث دلوقتي. جرّب تحدّث الصفحة كمان شوية.
          </p>
        </main>
      ) : (
        <>
          <CategoryNav categories={categories.map(({ slug, name }) => ({ slug, name }))} />
          <main className="mx-auto max-w-5xl px-4 pb-28 sm:px-6">
            <p className="mt-6 text-xs font-semibold text-stone-500">
              الأسعار بالجنيه المصري. الطلب يوصلك لحد الباب والدفع كاش عند التسليم.
            </p>
            <MenuList categories={categories} />
          </main>
        </>
      )}

      <SiteFooter />
      <OrderBar />
    </>
  );
}
