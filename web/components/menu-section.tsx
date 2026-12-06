import { formatEgp } from '@/lib/format';
import type { MenuItem } from '@/lib/types';

export function MenuSection({ category, items }: { category: string; items: MenuItem[] }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-xl font-bold text-stone-800">{category}</h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4"
          >
            <div>
              <p className="font-semibold text-stone-900">{item.name}</p>
              {item.description ? (
                <p className="mt-1 text-sm leading-relaxed text-stone-500">{item.description}</p>
              ) : null}
            </div>
            <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-900">
              {formatEgp(item.priceEgp)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
