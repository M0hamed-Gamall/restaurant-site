import Image from 'next/image';
import Link from 'next/link';
import { isOpenAt } from '@/lib/hours';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

export function SiteHeader() {
  const open = isOpenAt(new Date(), RESTAURANT.hours);

  return (
    <header className="relative overflow-hidden bg-brand-deep text-white">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden />

      <div className="relative mx-auto max-w-5xl px-4 pb-10 pt-10 sm:px-6 sm:pb-14 sm:pt-14">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Image
            src="/logo.png"
            alt=""
            width={80}
            height={80}
            priority
            className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20"
          />
          <div>
            <p className="text-[11px] font-bold tracking-[0.3em] text-sun">MAKANI RESTAURANT</p>
            <h1 className="mt-1 text-4xl font-black leading-none sm:text-5xl">{RESTAURANT.name}</h1>
          </div>
        </div>

        <p className="mt-5 text-lg font-bold text-sun sm:text-xl">{RESTAURANT.tagline}</p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          مشويات وصواني ووجبات أرز، ومعاها بيتزا وبرجر وكريب. اطلب من المنيو ويوصلك لحد الباب،
          والدفع كاش عند التسليم.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/order"
            className="rounded-xl bg-sun px-5 py-3 text-sm font-extrabold text-brand-deep transition hover:brightness-105"
          >
            اطلب أونلاين
          </Link>
          <a
            href={`tel:${RESTAURANT.phoneTel}`}
            className="rounded-xl border border-white/35 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
          >
            اتصل بينا
          </a>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
              open ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/70'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${open ? 'bg-emerald-400' : 'bg-white/50'}`}
              aria-hidden
            />
            {open ? 'مفتوح الآن' : 'مقفول دلوقتي'}
          </span>
        </div>

        <dl className="mt-8 grid gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-[11px] font-bold tracking-wide text-white/50">المواعيد</dt>
            <dd className="mt-1 text-white/90">{OPENING_HOURS}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold tracking-wide text-white/50">العنوان</dt>
            <dd className="mt-1 text-white/90">{RESTAURANT.address}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold tracking-wide text-white/50">التليفون</dt>
            <dd className="mt-1">
              <a href={`tel:${RESTAURANT.phoneTel}`} className="font-bold text-sun" dir="ltr">
                {RESTAURANT.phoneDisplay}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </header>
  );
}
