/**
 * The intro copy at the top of the order page.
 *
 * The owner is still deciding how an order gets confirmed, so the paragraph, the
 * "from ... EGP" badge and the "do you have an account?" line are switched off
 * here rather than deleted. Flip a flag back to true and that line returns in the
 * place it used to sit. The heading above them stays either way.
 */
export const ORDER_INTRO = {
  /** The line under the heading: pick what you like, leave your name and address. */
  showParagraph: false,
  /** The small "الأصناف من ١٠ ج.م" chip on the left of the heading. */
  showPriceBadge: false,
  /** The link through to the customer's own orders, or to sign in. */
  showAccountLine: false,

  eyebrow: 'المنيو · أوردر',
  paragraph:
    'اختار اللي يعجبك، اكتب اسمك ورقمك والعنوان، وإحنا نتصل نأكد قبل ما يطلع من المطبخ.',
  priceBadgePrefix: 'الأصناف من',
  accountSignedIn: 'طلباتي على حسابي',
  accountSignedOut: 'عندك حساب؟ ادخل تشوف طلباتك',
};
