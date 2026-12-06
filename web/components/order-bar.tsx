import Link from 'next/link';
import { RESTAURANT } from '@/lib/restaurant';

/** On a phone the order button rides along the bottom of the screen. */
export function OrderBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200 bg-white/95 px-3 py-2.5 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Link
          href="/order"
          className="flex-1 rounded-lg bg-brand px-4 py-3.5 text-center text-sm font-extrabold text-white"
        >
          اطلب دلوقتي
        </Link>
        <a
          href={`tel:${RESTAURANT.phoneTel}`}
          className="rounded-lg border-2 border-ink px-4 py-3.5 text-sm font-extrabold text-ink"
        >
          اتصل
        </a>
      </div>
    </div>
  );
}
