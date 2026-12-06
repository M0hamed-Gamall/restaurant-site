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
  /**
   * The menu prints three handles: "makani مكاني" on Facebook, "makani Restaurant"
   * on Instagram and "makaniofficial" on TikTok. Only the TikTok one can be turned
   * into a link with confidence, so it is the only one the site shows. Facebook and
   * Instagram go back in once the exact page URLs are confirmed.
   */
  tiktok: {
    handle: 'makaniofficial',
    url: 'https://www.tiktok.com/@makaniofficial',
  },
} as const;

/** The same hours in words, for places that cannot compute an open/closed state. */
export const OPENING_HOURS = 'يوميًا من ٢:٣٠ العصر لـ ٢ الصبح';
