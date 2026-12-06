import { formatEgp } from '@/lib/format';
import type { MenuCategory, MenuItem, MenuVariant } from '@/lib/types';

function NewBadge() {
  return (
    <span className="rounded-md bg-brand px-1.5 py-0.5 text-[10px] font-extrabold text-white">جديد</span>
  );
}

function VariantStrip({ variants }: { variants: MenuVariant[] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {variants.map((variant) => (
        <span
          key={variant.id}
          className="inline-flex items-center gap-1.5 rounded-lg bg-stone-50 px-2 py-1 text-xs ring-1 ring-stone-200/70"
        >
          <span className="font-bold text-stone-500">{variant.label || 'سعر'}</span>
          <span className="font-black text-brand">{formatEgp(variant.priceEgp)}</span>
        </span>
      ))}
    </div>
  );
}

function MenuRow({ item }: { item: MenuItem }) {
  const single = item.variants.length === 1 && item.variants[0].label === '';

  return (
    <li className="break-inside-avoid px-4 py-3.5">
      <div className="flex items-baseline gap-3">
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-black text-ink">
          {item.name}
          {item.isNew ? <NewBadge /> : null}
        </span>

        {single ? (
          <>
            <span className="price-leader mb-1 hidden h-1 flex-1 sm:block" aria-hidden />
            <span className="shrink-0 text-[15px] font-black text-brand">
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
    <div className="mt-8 space-y-12">
      {categories.map((category, index) => (
        <section key={category.slug} id={category.slug} className="scroll-mt-36">
          <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-2">
            <h3 className="display flex items-baseline gap-3 text-[clamp(1.4rem,3vw,2rem)] text-ink">
              <span className="text-xs font-extrabold tracking-[0.2em] text-stone-400">
                {String(index + 1).padStart(2, '0')}
              </span>
              {category.name}
            </h3>
            <span className="text-[11px] font-extrabold text-stone-400">{category.items.length} صنف</span>
          </div>

          {category.note ? (
            <p className="mt-3 rounded-xl bg-sun/25 px-3 py-2 text-xs font-bold text-stone-700">{category.note}</p>
          ) : null}

          <ul className="mt-3 grid gap-x-8 rounded-2xl border border-stone-200 bg-white px-4 py-2 sm:grid-cols-2 sm:divide-x sm:divide-x-reverse sm:divide-stone-100">
            {category.items.map((item) => (
              <MenuRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
