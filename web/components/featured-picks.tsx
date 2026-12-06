import Link from 'next/link';
import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem } from '@/lib/types';

/** The categories whose first dish earns a card on the homepage. */
const PICK_SLUGS = ['trays', 'grills', 'pizza', 'beef-burger'];

export type Pick = {
  item: MenuItem;
  categoryName: string;
};

/** Four real dishes, one from each of the categories people order most. */
export function pickDishes(categories: MenuCategory[]): Pick[] {
  const picks: Pick[] = [];

  for (const slug of PICK_SLUGS) {
    const category = categories.find((candidate) => candidate.slug === slug);
    const item = category?.items[0];
    if (category && item) picks.push({ item, categoryName: category.name });
  }

  if (picks.length < 4) {
    for (const category of categories) {
      for (const item of category.items) {
        if (picks.length >= 4) break;
        if (!picks.some((pick) => pick.item.id === item.id)) picks.push({ item, categoryName: category.name });
      }
    }
  }

  return picks.slice(0, 4);
}

function priceFrom(item: MenuItem): string {
  const prices = item.variants.map((variant) => variant.priceEgp);
  const cheapest = Math.min(...prices);
  return prices.length > 1 ? `من ${formatEgp(cheapest)}` : formatEgp(cheapest);
}

export function FeaturedPicks({ picks }: { picks: Pick[] }) {
  if (picks.length === 0) return null;

  return (
    <section id="picks" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.35em] text-stone-400">أشهر الأصناف</p>
          <h2 className="display mt-2 pb-1 text-[clamp(1.75rem,4vw,2.75rem)] text-ink">
            اللي <span className="text-brand">الكل بيطلبه</span>
          </h2>
        </div>
        <Link
          href="#menu"
          className="rounded-lg border-2 border-ink px-4 py-2.5 text-xs font-extrabold text-ink transition hover:bg-ink hover:text-white"
        >
          المنيو كامل ←
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {picks.map(({ item, categoryName }) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="tile relative grid aspect-[16/10] place-items-center px-4 text-center sm:aspect-[4/3]">
              {item.isNew ? (
                <span className="absolute right-3 top-3 rounded-md bg-brand px-2 py-1 text-[10px] font-extrabold text-white">
                  جديد
                </span>
              ) : null}
              <h3 className="display text-2xl leading-tight text-brand-deep">{item.name}</h3>
            </div>

            <div className="flex flex-1 flex-col p-4">
              <p className="text-[10px] font-extrabold tracking-[0.2em] text-stone-400">{categoryName}</p>
              {item.description ? (
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-500">{item.description}</p>
              ) : null}
              <p className="mt-auto pt-3 text-lg font-black text-brand">{priceFrom(item)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
