import Image from 'next/image';
import Link from 'next/link';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-brand-deep text-white/75">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div>
            <div className="flex items-center gap-3">
              <Image src="/logo.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 object-contain" />
              <div>
                <p className="text-lg font-black text-white">{RESTAURANT.name}</p>
                <p className="text-[11px] font-bold tracking-[0.25em] text-sun">
                  {RESTAURANT.nameLatin} RESTAURANT
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{RESTAURANT.tagline}</p>
          </div>

          <div className="space-y-3 text-sm">
            <p className="flex items-start gap-2">
              <span className="mt-0.5 text-sun" aria-hidden>
                ●
              </span>
              {RESTAURANT.address}
            </p>
            <p className="flex items-start gap-2">
              <span className="mt-0.5 text-sun" aria-hidden>
                ●
              </span>
              {OPENING_HOURS}
            </p>
            <p className="flex items-start gap-2">
              <span className="mt-0.5 text-sun" aria-hidden>
                ●
              </span>
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-bold text-white" dir="ltr">
                {RESTAURANT.phoneDisplay}
              </a>
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <Link
              href="/order"
              className="inline-block rounded-xl bg-sun px-4 py-2.5 text-sm font-extrabold text-brand-deep"
            >
              اطلب أونلاين
            </Link>
            <p>
              <a
                href={RESTAURANT.instagram.url}
                className="font-bold text-white hover:text-sun"
                target="_blank"
                rel="noreferrer"
              >
                إنستجرام <span dir="ltr">@{RESTAURANT.instagram.handle}</span>
              </a>
            </p>
            <p className="text-xs text-white/50">الدفع كاش عند التسليم.</p>
          </div>
        </div>

        <p className="mt-8 border-t border-white/15 pt-5 text-xs text-white/45">
          © 2026 {RESTAURANT.name} — كل الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
