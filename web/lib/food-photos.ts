/**
 * Every food photo on the site, and where it came from.
 *
 * Two things matter here. The first is the match: the picture has to be the
 * dish it sits on, or it is worse than no picture. The second is provenance:
 * the page each file came from, and the terms it came under, are recorded next
 * to it so any of them can be traced, swapped or taken down in a minute.
 *
 * Swapping in the restaurant's own photos needs no code change at all: drop a
 * file over the one in web/public/food/ with the same name and it is live. To
 * give one dish its own picture, add an entry to ITEM_PHOTOS keyed by its id.
 */
export type FoodPhoto = {
  /** Path under /public. */
  src: string;
  /** What the customer hears, in Arabic. */
  alt: string;
  /** What is actually in the frame, so the match can be checked without opening the file. */
  subject: string;
  /** The page the file was downloaded from. */
  source: string;
  license: string;
  licenseUrl: string;
  /** The day the file was taken from that page. */
  retrieved: string;
};

const PEXELS_LICENSE = 'Pexels License — free to use, no attribution required';

function pexels(id: number, slug: string): string {
  return `https://www.pexels.com/photo/${slug}-${id}/`;
}

/** The one big dish at the top of the homepage. */
export const HERO_PHOTO: FoodPhoto = {
  src: '/food/hero.jpg',
  alt: 'صينية مشويات مشكلة ومعاها بطاطس',
  subject: 'Mixed grill platter with fries',
  source: pexels(33233599, 'delicious-mixed-grill-platter-with-fries'),
  license: PEXELS_LICENSE,
  licenseUrl: 'https://www.pexels.com/license/',
  retrieved: '2026-12-06',
};

/** One photo per menu category, keyed by the category slug the API returns. */
export const CATEGORY_PHOTOS: Record<string, FoodPhoto> = {
  trays: {
    src: '/food/trays.jpg',
    alt: 'صينية مشويات مشكلة',
    subject: 'Assorted grilled meats on serving trays',
    source: pexels(37924304, 'assorted-grilled-meats-on-serving-trays'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  appetizers: {
    src: '/food/appetizers.jpg',
    alt: 'طبق حمص بالطحينة وعليه حمص مقرمش',
    subject: 'Hummus platter with crispy chickpeas',
    source: pexels(30312766, 'delicious-hummus-platter-with-crispy-chickpeas'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  grills: {
    src: '/food/grills.jpg',
    alt: 'أسياخ كباب مشوية على الفحم',
    subject: 'Grilled kebab skewers on the grill',
    source: pexels(37080253, 'juicy-grilled-kebabs-sizzling-on-bbq'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  'rice-meals': {
    src: '/food/rice-meals.jpg',
    alt: 'طبق أرز مع فراخ مشوية',
    subject: 'Chicken with rice on a plate',
    source: pexels(21821575, 'chicken-with-rice-served-on-plate'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  sandwiches: {
    src: '/food/sandwiches.jpg',
    alt: 'ساندوتش شاورما مقطوع من النص',
    subject: 'Shawarma wrap, cut in half',
    source: pexels(6416559, 'close-up-shot-of-shawarma'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  pizza: {
    src: '/food/pizza.jpg',
    alt: 'بيتزا مارجريتا بالريحان',
    subject: 'Margherita pizza',
    source: pexels(31596394, 'delicious-margherita-pizza-with-fresh-toppings'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  'beef-burger': {
    src: '/food/beef-burger.jpg',
    alt: 'برجر بيف بالجبنة والخس',
    subject: 'Beef burger with cheese and lettuce',
    source: pexels(34407510, 'delicious-gourmet-burger-with-lettuce-and-cheese'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  'chicken-burger': {
    src: '/food/chicken-burger.jpg',
    alt: 'ساندوتش برجر فراخ مقرمش',
    subject: 'Crispy chicken burger',
    source: pexels(12419179, 'burger-with-cheese-and-lettuce'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  strips: {
    src: '/food/strips.jpg',
    alt: 'استريس فراخ مقرمش مع صوص للتغميس',
    subject: 'Crispy fried chicken tenders with dipping sauce',
    source: pexels(29653191, 'crispy-fried-chicken-tenders-with-dipping-sauce'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  crepes: {
    src: '/food/crepes.jpg',
    alt: 'كريب محشي بالفراولة',
    subject: 'Crepe with strawberry',
    source: pexels(3225499, 'photo-of-crepe-beside-strawberry'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
  drinks: {
    src: '/food/drinks.jpg',
    alt: 'كوب عصير برتقال طازج',
    subject: 'Glass of fresh orange juice',
    source: pexels(14692486, 'glass-with-orange-juice'),
    license: PEXELS_LICENSE,
    licenseUrl: 'https://www.pexels.com/license/',
    retrieved: '2026-12-06',
  },
};

/**
 * A single dish can have its own photo. Empty today: every dish falls back to
 * its category picture, and a dish with nothing at all gets the printed tile.
 */
export const ITEM_PHOTOS: Record<number, FoodPhoto> = {};

export function categoryPhoto(slug: string): FoodPhoto | null {
  return CATEGORY_PHOTOS[slug] ?? null;
}

export function itemPhoto(itemId: number, categorySlug: string): FoodPhoto | null {
  return ITEM_PHOTOS[itemId] ?? categoryPhoto(categorySlug);
}

/** Everything that ships in /public/food, for the credits page and the repo record. */
export function allPhotos(): FoodPhoto[] {
  return [HERO_PHOTO, ...Object.values(CATEGORY_PHOTOS), ...Object.values(ITEM_PHOTOS)];
}
