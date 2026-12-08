import { DishPhoto } from '@/components/dish-photo';
import { categoryPhoto } from '@/lib/food-photos';
import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem, MenuVariant } from '@/lib/types';

function NewBadge() {
  return <span className="rounded-sm bg-brand px-1.5 py-0.5 text-[10px] font-extrabold text-white">جديد</span>;
}

function VariantStrip({ variants }: { variants: MenuVariant[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {variants.map((variant) => (
        <span
          key={variant.id}
          className="inline-flex items-center gap-1.5 rounded-sm bg-surface-3 px-2 py-1 text-xs ring-1 ring-line/70"
        >
          <span className="font-bold text-muted">{variant.label || 'سعر'}</span>
          <span className="font-black tabular-nums text-brand-text">{formatEgp(variant.priceEgp)}</span>
        </span>
      ))}
    </div>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  const single = item.variants.length === 1 && item.variants[0].label === '';

  return (
    <li className="break-inside-avoid rounded-lg border-b border-line/70 px-1 py-3.5 transition hover:bg-surface-3/60 sm:px-4">
      <div className="flex items-baseline gap-3">
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-black text-fg">
          {item.name}
          {item.isNew ? <NewBadge /> : null}
        </span>

        {single ? (
          <>
            <span className="price-leader mb-1 hidden h-1 flex-1 sm:block" aria-hidden />
            <span className="shrink-0 text-[15px] font-black tabular-nums text-brand-text">
              {formatEgp(item.variants[0].priceEgp)}
            </span>
          </>
        ) : null}
      </div>

      {item.description ? <p className="mt-1 text-xs leading-relaxed text-muted">{item.description}</p> : null}

      {single ? null : <VariantStrip variants={item.variants} />}
    </li>
  );
}

/**
 * The whole menu, set like a printed one: a rule, a number, the dishes in two
 * columns with the prices lined up on the left. The photo on each heading is the
 * one picture that section gets, not a thumbnail on every row.
 */
export function MenuList({ categories }: { categories: MenuCategory[] }) {
  return (
    <div className="mt-6 space-y-10">
      {categories.map((category, index) => {
        const photo = categoryPhoto(category.slug);

        return (
          <section key={category.slug} id={category.slug} className="scroll-mt-36">
            <div className="flex items-end justify-between gap-4 border-b-2 border-strong pb-2">
              <div className="flex items-center gap-3">
                {photo ? (
                  <DishPhoto
                    photo={photo}
                    name={category.name}
                    className="hidden h-14 w-20 shrink-0 sm:block"
                    sizes="80px"
                  />
                ) : null}
                <h3 className="display flex items-baseline gap-3 text-[clamp(1.4rem,3vw,2rem)] text-fg">
                  <span className="text-xs font-extrabold tracking-[0.2em] text-muted-2">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {category.name}
                </h3>
              </div>
              <span className="text-[11px] font-extrabold text-muted-2">{category.items.length} صنف</span>
            </div>

            {category.note ? (
              <p className="mt-3 border-s-2 border-brand px-3 py-1 text-xs font-bold text-muted">
                {category.note}
              </p>
            ) : null}

            <ul className="mt-2 grid gap-x-10 sm:grid-cols-2 sm:divide-x sm:divide-x-reverse sm:divide-line">
              {category.items.map((item) => (
                <MenuRow key={item.id} item={item} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
