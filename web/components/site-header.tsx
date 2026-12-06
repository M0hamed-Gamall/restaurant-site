import Image from 'next/image';
import Link from 'next/link';
import { AccountMenu } from '@/components/account-menu';
import { ThemeToggle } from '@/components/theme-toggle';
import { customerUser } from '@/lib/customer-session';
import { RESTAURANT } from '@/lib/restaurant';

const NAV_LINKS = [
  { href: '/#menu', label: 'المنيو' },
  { href: '/#picks', label: 'ابدأ من هنا' },
  { href: '/#about', label: 'عن المكان' },
  { href: '/#contact', label: 'اتصل بينا' },
];

/**
 * The strip that stays on top of every page: the wordmark, the way around the
 * menu, the customer's account and one loud button that starts an order from
 * anywhere.
 */
export async function SiteHeader() {
  const user = await customerUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:h-20 sm:gap-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image src="/logo.png" alt="" width={48} height={48} priority className="h-8 w-8 object-contain sm:h-11 sm:w-11" />
          <span className="leading-none">
            <span className="block text-base font-black tracking-tight text-fg sm:text-xl">{RESTAURANT.name}</span>
            <span className="mt-1 block text-[9px] font-extrabold tracking-[0.3em] text-brand-text">MAKANI</span>
          </span>
        </Link>

        <nav aria-label="أقسام الموقع" className="mx-auto hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-extrabold text-muted transition hover:text-fg"
            >
              {link.label}
            </Link>
          ))}
          {/* The number sits right after "اتصل بينا" so the two read as one contact area. */}
          <a
            href={`tel:${RESTAURANT.phoneTel}`}
            dir="ltr"
            className="-ms-5 text-sm font-extrabold text-fg-soft transition hover:text-brand-text"
          >
            {RESTAURANT.phoneDisplay}
          </a>
        </nav>

        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <a
            href={`tel:${RESTAURANT.phoneTel}`}
            dir="ltr"
            className="hidden text-sm font-extrabold text-fg-soft transition hover:text-brand-text sm:block lg:hidden"
          >
            {RESTAURANT.phoneDisplay}
          </a>
          <ThemeToggle />
          <AccountMenu user={user ? { name: user.name, phone: user.phone } : null} />
          <Link
            href="/order"
            className="whitespace-nowrap rounded-lg bg-brand px-3 py-2.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_-8px_rgba(225,29,34,0.9)] transition hover:bg-brand-dark sm:px-6 sm:py-3 sm:text-sm"
          >
            اطلب دلوقتي
          </Link>
        </div>
      </div>
    </header>
  );
}
