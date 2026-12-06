import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem, MenuVariant } from '@/lib/types';

function NewBadge() {
  return (
    <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] font-extrabold text-brand-deep">
      جديد
    </span>
  );
}

function VariantStrip({ variants }: { variants: MenuVariant[] }) {
  return (
    <div
      className={`mt-2 grid gap-1.5 sm:max-w-sm ${
        variants.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
      }`}
    >
      {variants.map((variant) => (
        <div key={variant.id} className="rounded-lg bg-stone-50 px-2 py-1.5 text-center">
          <div className="text-[11px] font-medium text-stone-500">{variant.label}</div>
          <div className="text-sm font-extrabold text-brand-dark">{formatEgp(variant.priceEgp)}</div>
        </div>
      ))}
    </div>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  const single = item.variants.length === 1 && item.variants[0].label === '';

  return (
    <li className="px-4 py-3.5">
      <div className="flex items-baseline gap-3">
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-bold text-stone-900">
          {item.name}
          {item.isNew ? <NewBadge /> : null}
        </span>

        {single ? (
          <>
            <span className="price-leader mb-1 hidden h-1 flex-1 sm:block" aria-hidden />
            <span className="shrink-0 text-[15px] font-extrabold text-brand">
              {formatEgp(item.variants[0].priceEgp)}
            </span>
          </>
        ) : null}
      </div>

      {item.description ? (
        <p className="mt-1 text-xs leading-relaxed text-stone-500">{item.description}</p>
      ) : null}

      {single ? null : <VariantStrip variants={item.variants} />}
    </li>
  );
}

export function MenuList({ categories }: { categories: MenuCategory[] }) {
  return (
    <div className="mt-8 space-y-10">
      {categories.map((category) => (
        <section key={category.slug} id={category.slug} className="scroll-mt-20">
          <div className="flex items-end justify-between gap-4 border-b-2 border-brand/15 pb-2">
            <h2 className="text-2xl font-black text-brand-deep">{category.name}</h2>
          </div>

          {category.note ? (
            <p className="mt-3 rounded-xl bg-sun/20 px-3 py-2 text-xs font-semibold text-stone-700">
              {category.note}
            </p>
          ) : null}

          <ul className="mt-3 divide-y divide-stone-100 overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200/80">
            {category.items.map((item) => (
              <MenuRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
