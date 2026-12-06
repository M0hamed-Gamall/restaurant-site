import { HERO_PHOTO, CATEGORY_PHOTOS, ITEM_PHOTOS as ITEM_OVERRIDES, type FoodPhoto } from './food-photos';
import { ITEM_PHOTOS } from './dish-photo-table';

/**
 * A photo for every dish on the menu.
 *
 * Matching runs on the dish name inside its section, because the same word means
 * different things in different places: "كفتة" in المشويات is a grilled skewer,
 * "كفتة" in الكريب is a filling. The rules below are ordered, so the specific
 * case wins over the general one, and anything that falls through lands on its
 * section's photo. Nothing on the menu ends up without a picture.
 *
 * Provenance for every file here is in this file and in docs/PHOTOS.md.
 */
const PEXELS = 'Pexels License — free to use, no attribution required';
const LICENSE_URL = 'https://www.pexels.com/license/';
const TAKEN = '2026-12-06';

function photo(src: string, alt: string, subject: string, page: string): FoodPhoto {
  return { src, alt, subject, source: page, license: PEXELS, licenseUrl: LICENSE_URL, retrieved: TAKEN };
}

export const DISH_PHOTOS: Record<string, FoodPhoto> = {
  fries: photo(
    '/food/fries.jpg',
    'بطاطس مقلية في سلة',
    'French fries in a basket',
    'https://www.pexels.com/photo/french-fries-on-basket-strainer-9328478/',
  ),
  'loaded-fries': photo(
    '/food/loaded-fries.jpg',
    'بطاطس بالجبنة والصوص',
    'Loaded fries with cheese and sauces',
    'https://www.pexels.com/photo/delicious-loaded-fries-with-cheese-and-sauces-29285460/',
  ),
  'mozzarella-sticks': photo(
    '/food/mozzarella-sticks.jpg',
    'أصابع موتزاريلا مقرمشة مع صوص',
    'Crispy fried mozzarella sticks with dip',
    'https://www.pexels.com/photo/crispy-fried-mozzarella-sticks-with-dipping-sauce-29872923/',
  ),
  coleslaw: photo(
    '/food/coleslaw.jpg',
    'طبق كول سلو',
    'Coleslaw in a bowl',
    'https://www.pexels.com/photo/vegetable-salad-on-white-ceramic-bowl-7362673/',
  ),
  soup: photo(
    '/food/soup.jpg',
    'طبق شوربة',
    'Bowl of soup',
    'https://www.pexels.com/photo/soup-in-bowl-15913595/',
  ),
  kebab: photo(
    '/food/kebab.jpg',
    'أسياخ كباب مشوية',
    'Grilled kebab skewers',
    'https://www.pexels.com/photo/grilled-kebab-skewers-in-sana-a-yemen-31249587/',
  ),
  kofta: photo(
    '/food/kofta.jpg',
    'كفتة مشوية مع طحينة',
    'Grilled kofta with tahini',
    'https://www.pexels.com/photo/traditional-kofta-dish-9181649/',
  ),
  shish: photo(
    '/food/shish.jpg',
    'أسياخ شيش طاووق على الفحم',
    'Grilled chicken skewers',
    'https://www.pexels.com/photo/delicious-grilled-chicken-skewers-over-charcoal-36798124/',
  ),
  sausage: photo(
    '/food/sausage.jpg',
    'سجق مشوي على الجريل',
    'Sausages on the grill',
    'https://www.pexels.com/photo/sausages-on-grill-14457754/',
  ),
  ribs: photo(
    '/food/ribs.jpg',
    'ريش ضاني مشوية مع صوص',
    'Grilled lamb chops with sauce',
    'https://www.pexels.com/photo/savory-grilled-lamb-chops-with-sauce-and-cabbage-38495651/',
  ),
  'meat-pizza': photo(
    '/food/meat-pizza.jpg',
    'بيتزا باللحمة',
    'Pepperoni pizza',
    'https://www.pexels.com/photo/close-up-shot-of-pepperoni-pizza-4109073/',
  ),
  'chicken-pizza': photo(
    '/food/chicken-pizza.jpg',
    'بيتزا فراخ بالصوص',
    'BBQ chicken pizza',
    'https://www.pexels.com/photo/delicious-bbq-chicken-pizza-with-creamy-sauce-33458051/',
  ),
  'savory-crepe': photo(
    '/food/savory-crepe.jpg',
    'كريب مالح محشي',
    'Folded savoury crepes',
    'https://www.pexels.com/photo/food-on-plate-11261348/',
  ),
  water: photo(
    '/food/water.jpg',
    'زجاجة مياه',
    'Bottle of water',
    'https://www.pexels.com/photo/clear-glass-h2o-bottle-113734/',
  ),
  cola: photo(
    '/food/cola.jpg',
    'كانز كولا',
    'Can of cola',
    'https://www.pexels.com/photo/close-up-of-a-can-of-coca-cola-11256166/',
  ),
};

function match(name: string, tests: [RegExp, string][]): string | null {
  for (const [pattern, key] of tests) {
    if (pattern.test(name)) return key;
  }
  return null;
}

/** A key can point at a dish photo, a section photo, or the hero. */
function photoByKey(key: string | null): FoodPhoto | null {
  if (!key) return null;
  if (key === 'hero') return HERO_PHOTO;
  return DISH_PHOTOS[key] ?? CATEGORY_PHOTOS[key] ?? null;
}

/**
 * The picture for one dish. The section decides what a word means; the name
 * decides which dish inside it; and the section's own photo is the floor, so
 * every dish on the menu comes back with a picture.
 */
export function photoForItem(name: string, categorySlug: string): FoodPhoto | null {
  const trimmed = name.trim();
  const floor = CATEGORY_PHOTOS[categorySlug] ?? HERO_PHOTO;

  if (categorySlug === 'drinks') {
    return photoByKey(match(trimmed, [[/مياه/, 'water'], [/كولا|كانز|بيبسي/, 'cola']])) ?? floor;
  }

  if (categorySlug === 'appetizers') {
    return (
      photoByKey(
        match(trimmed, [
          [/موتزاريلا|فريسكاس/, 'mozzarella-sticks'],
          [/كلو\s*سلو/, 'coleslaw'],
          [/تشيز|تشيلي|هالبينو|تكساس|سببيشيال|ستريس/, 'loaded-fries'],
          [/فرايز/, 'fries'],
        ]),
      ) ?? floor
    );
  }

  if (categorySlug === 'pizza') {
    return (
      photoByKey(
        match(trimmed, [
          [/جمبري|سيفود/, 'meat-pizza'],
          [/تشيكن|فرايد|سموكد/, 'chicken-pizza'],
          [/مارجريتا|ميكس تشيز|خضار/, 'pizza'],
          [/بيف|لحوم|هوت دوج|ايتاليانو/, 'meat-pizza'],
        ]),
      ) ?? floor
    );
  }

  if (categorySlug === 'beef-burger' || categorySlug === 'chicken-burger') {
    return (
      photoByKey(
        match(trimmed, [
          [/راب/, 'sandwiches'],
          [/تشيكن|رانش|شيلي|زنجر|مايتي|كرسبي/, 'chicken-burger'],
          [/بيف|ميني|كلاسيك|تيستي|روقان/, 'beef-burger'],
        ]),
      ) ?? floor
    );
  }

  if (categorySlug === 'crepes') {
    return (
      photoByKey(
        match(trimmed, [
          [/بانيكة/, 'crepes'],
          [/سجق|هوت دوج/, 'sausage'],
          [/شيش/, 'shish'],
          [/كفتة|طرب/, 'kofta'],
        ]),
      ) ?? DISH_PHOTOS['savory-crepe'] ?? floor
    );
  }

  if (categorySlug === 'sandwiches') {
    return (
      photoByKey(
        match(trimmed, [
          [/شوربة/, 'soup'],
          [/حواوشي/, 'sandwiches'],
          [/سجق/, 'sausage'],
          [/شيش/, 'shish'],
          [/طرب|كفتة/, 'kofta'],
          [/كباب/, 'kebab'],
        ]),
      ) ?? floor
    );
  }

  if (categorySlug === 'grills') {
    return (
      photoByKey(
        match(trimmed, [
          [/ريش/, 'ribs'],
          [/سجق/, 'sausage'],
          [/شيش/, 'shish'],
          [/طرب|كفتة/, 'kofta'],
          [/فراخ|فرخة/, 'trays'],
          [/كباب/, 'kebab'],
          [/مشكل/, 'hero'],
        ]),
      ) ?? floor
    );
  }

  if (categorySlug === 'rice-meals') {
    return (
      photoByKey(
        match(trimmed, [
          [/ميكس|مشكل|كباب وكفتة/, 'hero'],
          [/سجق/, 'sausage'],
          [/شيش/, 'shish'],
          [/طرب|كفتة/, 'kofta'],
          [/كباب/, 'kebab'],
          [/فرخة|فراخ/, 'trays'],
        ]),
      ) ?? floor
    );
  }

  return floor;
}

/** A dish's own picture, by id, which beats every rule. */
export function dishPhotoFor(itemId: number, name: string, categorySlug: string): FoodPhoto | null {
  return ITEM_OVERRIDES[itemId] ?? ITEM_PHOTOS[itemId] ?? photoForItem(name, categorySlug);
}
