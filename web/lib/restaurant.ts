/**
 * Facts about the restaurant. Everything the site says about Makani comes from
 * here, so changing one of them is a one-line change.
 */
export const RESTAURANT = {
  name: 'مكاني',
  nameLatin: 'MAKANI',
  tagline: 'ملوك الطعام الأصلي',
  phoneDisplay: '010 101 210 80',
  phoneTel: '+201010121080',
  address: 'مدينة الكردي، طريق المنزلة — أمام قاعة الدبسي',
  /** The kitchen is open every day, from half past two in the afternoon until two at night. */
  hours: {
    opensAt: '14:30',
    closesAt: '02:00',
    timeZone: 'Africa/Cairo',
  },
  instagram: {
    handle: 'makaniOfficial',
    url: 'https://www.instagram.com/makaniOfficial/',
  },
} as const;

/** The same hours in words, for places that cannot compute an open/closed state. */
export const OPENING_HOURS = 'يوميًا من ٢:٣٠ العصر لـ ٢ الصبح';
