const POINTS = [
  {
    title: 'المنيو كله في صفحة',
    detail: '١١ قسم، من الصواني للكريب، وكل صنف مكتوب بسعره.',
    icon: <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" strokeWidth="2" />,
  },
  {
    title: 'توصيل للكردي والمنزلة',
    detail: 'بنكلمك نأكد الطلب قبل ما يطلع من المطبخ.',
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
    title: 'كاش لما تستلم',
    detail: 'مفيش دفع أونلاين ولا بيانات كارت.',
    icon: (
      <>
        <rect x="2.5" y="6" width="19" height="12" rx="1" strokeWidth="2" />
        <circle cx="12" cy="12" r="2.5" strokeWidth="2" />
      </>
    ),
  },
];

/** Three lines under the hero, the way a shop writes its terms on the window. */
export function TrustBar() {
  return (
    <section className="border-b border-line bg-surface-3/60">
      <ul className="mx-auto grid max-w-6xl divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-x-reverse sm:divide-y-0">
        {POINTS.map((point) => (
          <li key={point.title} className="flex items-start gap-3 px-4 py-4 sm:px-6 sm:py-5">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="mt-0.5 h-6 w-6 shrink-0 text-brand-text" aria-hidden>
              {point.icon}
            </svg>
            <div>
              <p className="text-sm font-black text-fg">{point.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{point.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
