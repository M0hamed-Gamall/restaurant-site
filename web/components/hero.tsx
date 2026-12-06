import Image from 'next/image';
import Link from 'next/link';
import { HERO_PHOTO } from '@/lib/food-photos';
import { isOpenAt } from '@/lib/hours';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

/**
 * The first screen. The words sit on paper, the food runs off the edge, and the
 * red is a slab behind the photo rather than a stripe across the top. Nothing
 * here is centred: the eye starts at the headline and leaves through the dish.
 */
export function Hero({ itemCount }: { itemCount: number }) {
  const open = isOpenAt(new Date(), RESTAURANT.hours);

  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]">
        <div className="relative z-10 px-4 pb-8 pt-8 sm:px-8 sm:pb-10 lg:py-16">
          <p className="text-[11px] font-extrabold tracking-[0.3em] text-muted-2">
            مكاني · مدينة الكردي، طريق المنزلة
          </p>

          <h1 className="display mt-5 text-[clamp(3.1rem,9vw,6.4rem)] text-fg">
            مشويات
            <br />
            وصواني
            <br />
            <span className="text-brand-text">وأرز.</span>
          </h1>

          <p className="mt-6 max-w-[32ch] text-base font-semibold leading-relaxed text-muted">
            ومعاهم بيتزا وبرجر وكريب. بنفتح ٢:٣٠ العصر ونقفل ٢ الصبح، كل يوم.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/order"
              className="rounded-md bg-brand px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_-14px_rgba(225,29,34,1)] transition hover:bg-brand-dark"
            >
              اطلب دلوقتي
            </Link>
            <Link
              href="#menu"
              className="rounded-md border-2 border-strong px-6 py-3.5 text-sm font-extrabold text-fg transition hover:bg-strong hover:text-on-strong"
            >
              شوف المنيو
            </Link>
          </div>

          <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold text-muted">
            <span
              className={`inline-flex items-center gap-2 rounded-sm px-2.5 py-1.5 ${
                open ? 'bg-ok-bg text-ok-fg' : 'bg-surface-3 text-muted'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-ok-dot' : 'bg-muted-2'}`} aria-hidden />
              {open ? 'مفتوح دلوقتي' : 'مقفول دلوقتي'}
            </span>
            <span>{OPENING_HOURS}</span>
          </p>
        </div>

        {/* The dish, running past the edge of the page with the wordmark tucked into the corner. */}
        <div className="relative min-h-[300px] sm:min-h-[380px] lg:min-h-[470px]">
          <div className="absolute inset-0 bg-brand-deep" aria-hidden />
          <div className="absolute inset-y-0 start-0 end-0 overflow-hidden lg:-end-8">
            <Image
              src={HERO_PHOTO.src}
              alt={HERO_PHOTO.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              unoptimized
              className="object-cover object-[center_42%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-black/0" aria-hidden />
          </div>

          <div className="absolute bottom-4 start-4 flex items-center gap-3 rounded-sm bg-cream px-3 py-2 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.8)]">
            <Image src="/logo.png" alt="" width={40} height={40} className="h-9 w-9 object-contain" />
            <div className="leading-tight">
              <p className="text-sm font-black text-fg">{RESTAURANT.name}</p>
              <p className="mt-0.5 text-[10px] font-extrabold tracking-[0.2em] text-brand-text">
                {RESTAURANT.tagline}
              </p>
            </div>
          </div>

          <p className="absolute bottom-4 end-4 rounded-sm bg-white/15 px-2.5 py-1.5 text-[11px] font-extrabold text-white backdrop-blur-sm">
            {itemCount} صنف على المنيو
          </p>
        </div>
      </div>
    </section>
  );
}
