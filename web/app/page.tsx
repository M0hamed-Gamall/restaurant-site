import Link from 'next/link';
import { MenuSection } from '@/components/menu-section';
import { fetchMenu } from '@/lib/api';
import { OPENING_HOURS } from '@/lib/restaurant';
import type { MenuItem } from '@/lib/types';

// The page asks the API on every request, so the menu is never stale.
export const dynamic = 'force-dynamic';

function groupByCategory(items: MenuItem[]): [string, MenuItem[]][] {
  const groups = new Map<string, MenuItem[]>();
  for (const item of items) {
    const bucket = groups.get(item.category);
    if (bucket) {
      bucket.push(item);
    } else {
      groups.set(item.category, [item]);
    }
  }
  return [...groups.entries()];
}

export default async function HomePage() {
  let items: MenuItem[] = [];
  let menuUnavailable = false;

  try {
    items = await fetchMenu();
  } catch {
    menuUnavailable = true;
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24">
      <header className="pt-14">
        <p className="text-sm font-semibold tracking-wide text-amber-700">MAKANI RESTAURANT · مكاني</p>
        <h1 className="mt-3 text-3xl font-bold leading-snug text-stone-900 sm:text-4xl">
          ملوك الطعام الأصلي
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-stone-600">
          اطلب من منيو مكاني، ويوصلك لحد الباب. الدفع كاش عند التسليم.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/order"
            className="rounded-xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            اطلب دلوقتي
          </Link>
          <a
            href="tel:+201010121080"
            className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-400"
          >
            اتصل بينا
          </a>
        </div>
      </header>

      {menuUnavailable ? (
        <p className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          المنيو مش متاح دلوقتي. جرّب تحدّث الصفحة بعد شوية، أو اتصل بينا ونقولك المتاح.
        </p>
      ) : items.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
          المنيو فاضي دلوقتي. قريب هنضيف الأطباق.
        </p>
      ) : (
        groupByCategory(items).map(([category, categoryItems]) => (
          <MenuSection key={category} category={category} items={categoryItems} />
        ))
      )}

      <footer className="mt-16 border-t border-stone-200 pt-6 text-sm text-stone-500">
        <p>مكاني · مدينة الكردي، طريق المنزلة — أمام قاعة الدبسي</p>
        <p className="mt-1">{OPENING_HOURS}</p>
        <p className="mt-1">
          <a href="tel:+201010121080" className="font-semibold text-stone-700">
            010 101 210 80
          </a>
        </p>
      </footer>
    </main>
  );
}
