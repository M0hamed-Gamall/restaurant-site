import Image from 'next/image';
import Link from 'next/link';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-panel pb-24 text-on-panel/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-sm bg-cream">
                <Image src="/logo.png" alt="" width={44} height={44} className="h-9 w-9 object-contain" />
              </span>
              <div>
                <p className="text-lg font-black text-on-panel">{RESTAURANT.name}</p>
                <p className="text-[10px] font-extrabold tracking-[0.3em] text-sun">{RESTAURANT.nameLatin}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed">{RESTAURANT.tagline}</p>
          </div>

          <div id="about" className="scroll-mt-24">
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-on-panel/40">عن المكان</p>
            <p className="mt-3 text-sm leading-relaxed">
              مطبخ في الكردي على طريق المنزلة، قصاد قاعة الدبسي. مشويات وصواني وأرز، وبيتزا وبرجر
              وكريب لو الجو كده. بنفتح ٢:٣٠ العصر ونقفل ٢ الصبح، كل يوم.
            </p>
          </div>

          <div id="contact" className="scroll-mt-24">
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-on-panel/40">اتصل بينا</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href={`tel:${RESTAURANT.phoneTel}`} dir="ltr" className="font-black text-on-panel">
                  {RESTAURANT.phoneDisplay}
                </a>
              </li>
              <li>{RESTAURANT.address}</li>
              <li>{OPENING_HOURS}</li>
              <li>
                <a
                  href={RESTAURANT.tiktok.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-sun hover:underline"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-on-panel/40">اطلب</p>
            <Link
              href="/order"
              className="mt-3 inline-block rounded-md bg-brand px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
            >
              اطلب أونلاين
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-on-panel/50">
              الدفع كاش لما تستلم. بنتصل بك نأكد قبل ما الطلب يطلع من المطبخ.
            </p>
          </div>
        </div>

        <p className="mt-10 border-t border-on-panel/10 pt-6 text-xs text-on-panel/40">
          © {new Date().getFullYear()} {RESTAURANT.name} — {RESTAURANT.tagline}
        </p>
        <p className="mt-2 text-[11px] text-on-panel/30">
          تطوير وبرمجة{' '}
          <a
            href="https://mohamed-gamall-portfolio.vercel.app/#contact"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-on-panel/60 hover:underline"
          >
            Mohamed Gamal
          </a>
        </p>
      </div>
    </footer>
  );
}
