import Image from 'next/image';
import Link from 'next/link';
import { isOpenAt } from '@/lib/hours';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

/**
 * The first screen: one loud statement of who Makani is on one side, and the
 * wordmark standing in for a hero photo on the other. The tile bleeds off the
 * edge so the page does not read as a boxed-in card.
 */
export function Hero({ itemCount }: { itemCount: number }) {
  const open = isOpenAt(new Date(), RESTAURANT.hours);

  return (
    <section className="overflow-hidden border-b border-stone-200">
      <div className="mx-auto grid max-w-6xl items-stretch lg:grid-cols-[1.05fr_1fr]">
        <div className="px-4 pb-10 pt-10 sm:px-8 sm:pb-14 lg:py-20">
          <p className="text-[11px] font-extrabold tracking-[0.35em] text-stone-400">
            منيو مكاني · دكرنس والمنزلة
          </p>

          <p className="mt-7 text-[11px] font-extrabold tracking-[0.35em] text-brand">WELCOME TO MAKANI</p>

          <h1 className="display mt-3 pb-2 text-[clamp(3rem,8.5vw,6rem)] text-ink">
            ملوك
            <br />
            الطعام
            <br />
            <span className="text-brand">الأصلي.</span>
          </h1>

          <p className="mt-6 max-w-md text-base font-semibold leading-relaxed text-stone-600">
            مشويات وصواني ووجبات أرز، ومعاها بيتزا وبرجر وكريب. اطلب من المنيو ويوصلك لحد الباب،
            والدفع كاش عند التسليم.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/order"
              className="rounded-lg bg-brand px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_-12px_rgba(225,29,34,1)] transition hover:bg-brand-dark"
            >
              اطلب دلوقتي
            </Link>
            <Link
              href="#menu"
              className="rounded-lg border-2 border-ink px-6 py-3.5 text-sm font-extrabold text-ink transition hover:bg-ink hover:text-white"
            >
              شوف المنيو
            </Link>
          </div>

          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold text-stone-500">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 ${
                open ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-emerald-500' : 'bg-stone-400'}`} aria-hidden />
              {open ? 'مفتوح الآن' : 'مقفول دلوقتي'}
            </span>
            <span>{OPENING_HOURS}</span>
          </p>
        </div>

        {/* The wordmark takes the place a hero photo would, on a panel that runs off the edge. */}
        <div className="relative min-h-[320px] overflow-hidden bg-brand sm:min-h-[380px] lg:min-h-0">
          <div
            className="pointer-events-none absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-sun/90"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-32 -left-16 h-[380px] w-[380px] rounded-full bg-brand-deep"
            aria-hidden
          />

          <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
            <p className="ms-auto rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-extrabold tracking-[0.25em] text-white">
              {itemCount} صنف على المنيو
            </p>

            <div className="my-6 flex items-center gap-4">
              <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-cream shadow-xl sm:h-28 sm:w-28">
                <Image src="/logo.png" alt={RESTAURANT.name} width={96} height={96} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />
              </div>
              <p className="display text-[clamp(2rem,5vw,3.25rem)] text-white">
                {RESTAURANT.name}
                <span className="mt-2 block text-sm font-extrabold tracking-[0.3em] text-sun">
                  {RESTAURANT.nameLatin}
                </span>
              </p>
            </div>

            <p className="text-sm font-extrabold text-white/85">{RESTAURANT.tagline}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
