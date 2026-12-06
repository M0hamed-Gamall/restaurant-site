import Image from 'next/image';
import Link from 'next/link';
import { OPENING_HOURS, RESTAURANT } from '@/lib/restaurant';

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-white/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-cream">
                <Image src="/logo.png" alt="" width={44} height={44} className="h-9 w-9 object-contain" />
              </span>
              <div>
                <p className="text-lg font-black text-white">{RESTAURANT.name}</p>
                <p className="text-[10px] font-extrabold tracking-[0.3em] text-sun">{RESTAURANT.nameLatin}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed">{RESTAURANT.tagline}</p>
          </div>

          <div id="about" className="scroll-mt-24">
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-white/40">عن المكان</p>
            <p className="mt-3 text-sm leading-relaxed">
              مطبخ مصري على أصوله: مشويات وصواني ووجبات أرز، ومعاهم بيتزا وبرجر وكريب. الطلب توصيل،
              والدفع كاش عند التسليم.
            </p>
          </div>

          <div id="contact" className="scroll-mt-24">
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-white/40">اتصل بينا</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <a href={`tel:${RESTAURANT.phoneTel}`} dir="ltr" className="font-black text-white">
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
            <p className="text-[11px] font-extrabold tracking-[0.3em] text-white/40">اطلب</p>
            <Link
              href="/order"
              className="mt-3 inline-block rounded-lg bg-brand px-5 py-3 text-sm font-extrabold text-white transition hover:bg-brand-dark"
            >
              اطلب أونلاين
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-white/50">
              الدفع كاش عند التسليم. بنتصل بك لتأكيد الطلب قبل ما يطلع من المطبخ.
            </p>
          </div>
        </div>

        <p className="mt-10 border-t border-white/10 pt-6 text-xs text-white/40">
          © {new Date().getFullYear()} {RESTAURANT.name} — {RESTAURANT.tagline}
        </p>
      </div>
    </footer>
  );
}
