import Image from 'next/image';
import Link from 'next/link';
import { RESTAURANT } from '@/lib/restaurant';

const NAV_LINKS = [
  { href: '/#menu', label: 'المنيو' },
  { href: '/#picks', label: 'أشهر الأصناف' },
  { href: '/#about', label: 'عن المكان' },
  { href: '/#contact', label: 'اتصل بينا' },
];

/**
 * The strip that stays on top of every page: the wordmark, the way around the
 * menu, and one loud button that starts an order from anywhere.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:h-20 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image src="/logo.png" alt="" width={48} height={48} priority className="h-9 w-9 object-contain sm:h-11 sm:w-11" />
          <span className="leading-none">
            <span className="block text-lg font-black tracking-tight text-ink sm:text-xl">{RESTAURANT.name}</span>
            <span className="mt-1 block text-[9px] font-extrabold tracking-[0.3em] text-brand">MAKANI</span>
          </span>
        </Link>

        <nav aria-label="أقسام الموقع" className="mx-auto hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-extrabold text-stone-600 transition hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <a
            href={`tel:${RESTAURANT.phoneTel}`}
            dir="ltr"
            className="hidden text-sm font-extrabold text-stone-700 transition hover:text-brand sm:block"
          >
            {RESTAURANT.phoneDisplay}
          </a>
          <Link
            href="/order"
            className="rounded-lg bg-brand px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_6px_16px_-8px_rgba(225,29,34,0.9)] transition hover:bg-brand-dark sm:px-6 sm:py-3 sm:text-sm"
          >
            اطلب دلوقتي
          </Link>
        </div>
      </div>
    </header>
  );
}
