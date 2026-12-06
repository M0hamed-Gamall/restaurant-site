const POINTS = [
  {
    title: 'منيو كامل',
    detail: 'مشويات وصواني وبيتزا وبرجر في مكان واحد',
    icon: (
      <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" strokeWidth="2" />
    ),
  },
  {
    title: 'توصيل لحد الباب',
    detail: 'دكرنس والمنزلة، والطلب بالتليفون أو من الموقع',
    icon: (
      <>
        <path d="M3 7h11v9H3z" strokeWidth="2" />
        <path d="M14 11h4l3 3v2h-7z" strokeWidth="2" />
        <circle cx="7" cy="18" r="1.6" strokeWidth="2" />
        <circle cx="17.5" cy="18" r="1.6" strokeWidth="2" />
      </>
    ),
  },
  {
    title: 'الدفع كاش عند التسليم',
    detail: 'مفيش دفع أونلاين ولا بيانات كارت',
    icon: (
      <>
        <rect x="2.5" y="6" width="19" height="12" rx="2" strokeWidth="2" />
        <circle cx="12" cy="12" r="2.5" strokeWidth="2" />
      </>
    ),
  },
];

/** The three-line promise under the hero, the way a good shop signs its window. */
export function TrustBar() {
  return (
    <section className="border-b border-stone-200 bg-white">
      <ul className="mx-auto grid max-w-6xl divide-y divide-stone-200 sm:grid-cols-3 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
        {POINTS.map((point) => (
          <li key={point.title} className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-6">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="h-7 w-7 shrink-0 text-brand"
              aria-hidden
            >
              {point.icon}
            </svg>
            <div>
              <p className="text-sm font-black text-ink">{point.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500">{point.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
