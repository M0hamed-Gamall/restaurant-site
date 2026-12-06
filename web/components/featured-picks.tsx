import Link from 'next/link';
import { DishPhoto } from '@/components/dish-photo';
import { categoryPhoto } from '@/lib/food-photos';
import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem } from '@/lib/types';

/** The categories whose first dish earns a place on the homepage. */
const PICK_SLUGS = ['trays', 'grills', 'pizza', 'beef-burger'];

export type Pick = {
  item: MenuItem;
  categoryName: string;
  slug: string;
};

/** Four real dishes, one from each of the categories people order most. */
export function pickDishes(categories: MenuCategory[]): Pick[] {
  const picks: Pick[] = [];

  for (const slug of PICK_SLUGS) {
    const category = categories.find((candidate) => candidate.slug === slug);
    const item = category?.items[0];
    if (category && item) picks.push({ item, categoryName: category.name, slug: category.slug });
  }

  if (picks.length < 4) {
    for (const category of categories) {
      for (const item of category.items) {
        if (picks.length >= 4) break;
        if (!picks.some((pick) => pick.item.id === item.id)) {
          picks.push({ item, categoryName: category.name, slug: category.slug });
        }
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

/**
 * One dish takes the width of the page, the other three queue up beside it in a
 * ruled list. A row of four identical cards is what a template does; a menu has
 * a house dish and then the rest.
 */
export function FeaturedPicks({ picks }: { picks: Pick[] }) {
  if (picks.length === 0) return null;

  const [lead, ...rest] = picks;

  return (
    <section id="picks" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-3">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.3em] text-muted-2">لو أول مرة تطلب</p>
          <h2 className="display mt-2 pb-1 text-[clamp(1.75rem,4vw,2.75rem)] text-fg">
            ابدأ <span className="text-brand-text">من هنا</span>
          </h2>
        </div>
        <Link
          href="#menu"
          className="rounded-md border-2 border-strong px-4 py-2.5 text-xs font-extrabold text-fg transition hover:bg-strong hover:text-on-strong"
        >
          المنيو كله ←
        </Link>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <Link href={`#${lead.slug}`} className="group lg:col-span-7">
          <DishPhoto
            photo={categoryPhoto(lead.slug)}
            name={lead.item.name}
            className="aspect-[4/3] w-full sm:aspect-[16/11]"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
          <div className="mt-3 flex items-baseline justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold tracking-[0.2em] text-muted-2">{lead.categoryName}</p>
              <h3 className="display mt-1 text-2xl leading-tight text-fg group-hover:text-brand-text">
                {lead.item.name}
              </h3>
              {lead.item.description ? (
                <p className="mt-1 line-clamp-2 max-w-[46ch] text-xs leading-relaxed text-muted">
                  {lead.item.description}
                </p>
              ) : null}
            </div>
            <p className="shrink-0 text-lg font-black text-brand-text">{priceFrom(lead.item)}</p>
          </div>
        </Link>

        <ul className="divide-y divide-line border-y border-line lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:border-t-0">
          {rest.map(({ item, categoryName, slug }) => (
            <li key={item.id}>
              <Link href={`#${slug}`} className="group flex items-center gap-3 py-4">
                <DishPhoto
                  photo={categoryPhoto(slug)}
                  name={item.name}
                  className="h-[72px] w-24 shrink-0"
                  sizes="80px"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold tracking-[0.2em] text-muted-2">
                    {categoryName}
                  </span>
                  <span className="mt-0.5 block truncate text-[15px] font-black text-fg group-hover:text-brand-text">
                    {item.name}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-black text-brand-text">{priceFrom(item)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
