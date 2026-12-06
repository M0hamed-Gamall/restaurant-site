import Link from 'next/link';
import { RESTAURANT } from '@/lib/restaurant';

/** On a phone the order button rides along the bottom of the screen. */
export function OrderBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-3 py-2.5 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Link
          href="/order"
          className="flex-1 rounded-xl bg-brand px-4 py-3 text-center text-sm font-extrabold text-white"
        >
          اطلب أونلاين
        </Link>
        <a
          href={`tel:${RESTAURANT.phoneTel}`}
          className="rounded-xl border border-stone-300 px-4 py-3 text-sm font-bold text-stone-700"
        >
          اتصل
        </a>
      </div>
    </div>
  );
}
