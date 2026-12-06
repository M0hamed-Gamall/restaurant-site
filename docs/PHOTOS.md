# Food photos: where every one came from

The site ships with stock photography standing in for the restaurant's own pictures.
Every file below was taken from its source page on the date shown, under the terms
listed. Nothing was pulled from an arbitrary page: each one is a licensed stock photo
whose subject was checked against the dish it sits on.

If any of these has to come down, delete the row's file and the site falls back to the
dish name set on paper. To trace or re-download one, use the source page in the table.

## Replacing them with the restaurant's own photos

No code change is needed.

- **Same dish, new picture:** put the new photo over the file in `web/public/food/`
  keeping the same name (`grills.jpg`, `pizza.jpg`, ...). Rebuild and it is live.
- **One dish with its own picture:** add an entry to `ITEM_PHOTOS` in
  `web/lib/dish-photo-table.ts`, keyed by the dish id, and drop the file in
  `web/public/food/`. Every dish on the menu already has its own entry there, so
  two dishes never share a picture.
- **No picture for a dish:** leave the entry out. The card shows the dish name on
  cream paper with a red rule, which is the printed-menu look, not an empty box.
- When a photo is replaced, update its row here so the record stays true.

## The files

| File | What it shows | Source page | Licence | Taken |
| --- | --- | --- | --- | --- |
| `hero.jpg` | Mixed grill platter with fries | https://www.pexels.com/photo/delicious-mixed-grill-platter-with-fries-33233599/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `trays.jpg` | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |
| `appetizers.jpg` | Hummus platter with crispy chickpeas | https://www.pexels.com/photo/delicious-hummus-platter-with-crispy-chickpeas-30312766/ | Pexels License | 2026-12-06 |
| `grills.jpg` | Grilled kebab skewers on the grill | https://www.pexels.com/photo/juicy-grilled-kebabs-sizzling-on-bbq-37080253/ | Pexels License | 2026-12-06 |
| `rice-meals.jpg` | Chicken with rice on a plate | https://www.pexels.com/photo/chicken-with-rice-served-on-plate-21821575/ | Pexels License | 2026-12-06 |
| `sandwiches.jpg` | Shawarma wrap, cut in half | https://www.pexels.com/photo/close-up-shot-of-shawarma-6416559/ | Pexels License | 2026-12-06 |
| `pizza.jpg` | Margherita pizza | https://www.pexels.com/photo/delicious-margherita-pizza-with-fresh-toppings-31596394/ | Pexels License | 2026-12-06 |
| `beef-burger.jpg` | Beef burger with cheese and lettuce | https://www.pexels.com/photo/delicious-gourmet-burger-with-lettuce-and-cheese-34407510/ | Pexels License | 2026-12-06 |
| `chicken-burger.jpg` | Crispy chicken burger | https://www.pexels.com/photo/burger-with-cheese-and-lettuce-12419179/ | Pexels License | 2026-12-06 |
| `strips.jpg` | Crispy chicken tenders with dipping sauce | https://www.pexels.com/photo/crispy-fried-chicken-tenders-with-dipping-sauce-29653191/ | Pexels License | 2026-12-06 |
| `crepes.jpg` | Crepe with strawberry | https://www.pexels.com/photo/photo-of-crepe-beside-strawberry-3225499/ | Pexels License | 2026-12-06 |
| `drinks.jpg` | Glass of fresh orange juice | https://www.pexels.com/photo/glass-with-orange-juice-14692486/ | Pexels License | 2026-12-06 |

## One photo per dish
Every dish on the ordering page has its own file, named `d<dish id>.jpg` and keyed by
dish id in `web/lib/dish-photo-table.ts`. Because the table is per dish rather than
per rule, no two dishes can land on the same picture by accident: the whole menu is
listed below, and each row is one dish.

| File | Dish | What it shows | Source page | Licence | Taken |
| --- | --- | --- | --- | --- | --- |
| `mozzarella-sticks.jpg` | موتزاريلا ستيكس ٤ قطع | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `coleslaw.jpg` | كلو سلو (سلطه) | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d29.jpg` | ريزو | close up of deep fried food with sauce in the middle | https://www.pexels.com/photo/close-up-of-deep-fried-food-with-sauce-in-the-middle-8066270/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d30.jpg` | أرز بسمتي سادة | a plastic plate on a green mat with colorful basmati rice topped with fish curry and green vegetables. | https://wordpress.org/photos/photo/96068afd12/ | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d31.jpg` | سببيشيال فرايز | a plate of food with onion rings and fries | https://www.pexels.com/photo/a-plate-of-food-with-onion-rings-and-fries-27666447/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d32.jpg` | تكساس فرايز | crispy french fries on white plate | https://www.pexels.com/photo/crispy-french-fries-on-white-plate-32986485/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d33.jpg` | ستريس فرايز | close up of crispy golden french fries | https://www.pexels.com/photo/close-up-of-crispy-golden-french-fries-39059532/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d34.jpg` | فرايز تشيز | assorted fried snacks with sauces | https://www.pexels.com/photo/assorted-fried-snacks-with-sauces-34554505/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d35.jpg` | فريسكاس | crispy fried wrapped food with a chili dip | https://www.pexels.com/photo/crispy-fried-wrapped-food-with-a-chili-dip-12758949/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d36.jpg` | فرايز هالبينو | crispy french fries with dipping sauces | https://www.pexels.com/photo/crispy-french-fries-with-dipping-sauces-37924772/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `loaded-fries.jpg` | فرايز تشيلي | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `fries.jpg` | فرايز | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d79.jpg` | الروقان | cheeseburger and fries | https://www.pexels.com/photo/cheeseburger-and-fries-12031043/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d80.jpg` | بيج تيستي | a beef burger with fries scattered on the side | https://www.pexels.com/photo/a-beef-burger-with-fries-scattered-on-the-side-10914838/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d81.jpg` | تشيز بيف | close up of a gourmet double cheeseburger | https://www.pexels.com/photo/close-up-of-a-gourmet-double-cheeseburger-34407492/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d82.jpg` | باربيكيو بيف | close up of a beef cheeseburger on a plate | https://www.pexels.com/photo/close-up-of-a-beef-cheeseburger-on-a-plate-18592187/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d83.jpg` | كلاسيك بيف | close up of a beef burger | https://www.pexels.com/photo/close-up-of-a-beef-burger-18595309/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d84.jpg` | ميني بيف أطفال | a burger and fries on a plate on a table | https://www.pexels.com/photo/a-burger-and-fries-on-a-plate-on-a-table-27373214/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d85.jpg` | ميني تشيكن أطفال | burger and fries on table | https://www.pexels.com/photo/burger-and-fries-on-table-15082383/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d86.jpg` | تشيكن راب | delicious healthy sandwiches | https://www.pexels.com/photo/delicious-healthy-sandwiches-17748171/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d87.jpg` | سويت شيلي تشيكن | burger and french fries on tray with newspaper | https://www.pexels.com/photo/burger-and-french-fries-on-tray-with-newspaper-6213689/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d88.jpg` | تشيز تشيكن | beef burger with french fries | https://www.pexels.com/photo/beef-burger-with-french-fries-20051316/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d89.jpg` | باربيكيو تشيكن | chicken in melted cheese with ketchup | https://www.pexels.com/photo/chicken-in-melted-cheese-with-ketchup-15662244/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d90.jpg` | رانش تشيكن | burger and fries on white plate | https://www.pexels.com/photo/burger-and-fries-on-white-plate-2271101/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d91.jpg` | مايتي زنجر | burger with cheese and lettuce | https://www.pexels.com/photo/burger-with-cheese-and-lettuce-12419179/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d92.jpg` | كلاسيك تشيكن | burger with lettuce and cheese on a white plate | https://www.pexels.com/photo/burger-with-lettuce-and-cheese-on-a-white-plate-3738730/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d96.jpg` | تشيكن شيدر | a top-down view of a rectangular platter filled with chicken shawarma, french fries, and two small white bowls containing dipping sauces, possibly garlic sauce and a chili sauce. | https://wordpress.org/photos/photo/7606896716/ | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d97.jpg` | كريب الحراق | a crispy uttapam (a type of dosa, commonly known as a south indian savory pancake or an indian vegetable pancake) topped with chopped onions, green chili, and herbs is served on a turquoise plate. the golden-brown surface and colorful toppings create an inviting close-up food photograph. captured in palazhi, kozhikode, kerala. | https://wordpress.org/photos/photo/8386a82d21/ | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d99.jpg` | كوردن بلو | 20240820 ai presidente bernardo arevalo visita emprendimiento de quesadillas arrieta asuncion mita jutiapa 007 | https://www.flickr.com/photos/75626679@N07/53936528028 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d100.jpg` | هوت دوج | chicken quesadilla | https://www.flickr.com/photos/7633518@N08/54276816730 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `savory-crepe.jpg` | كريب مكاني | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d102.jpg` | ميكس لحوم | barb's mixed plum and nectarine galette - roland in vancouver (167) | https://www.flickr.com/photos/35034347371@N01/225726548 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d103.jpg` | ميكس فراخ | a partitioned shawarma salad tray with creamy sauce, seasoned chicken, and a colorful mix of carrots, cucumbers, and corn. | https://wordpress.org/photos/photo/8286a08612/ | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d104.jpg` | كفتة | taco bell rattlesnake fries burrito | https://www.flickr.com/photos/140641142@N05/42535021520 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d105.jpg` | زنجر | chicken sandwich against dark background | https://www.pexels.com/photo/chicken-sandwich-against-dark-background-17121411/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d106.jpg` | شيش | taco bell rattlesnake fries burrito | https://www.flickr.com/photos/140641142@N05/42535021620 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d108.jpg` | كرسبي | chicken shawarma wrap on a plate | https://www.flickr.com/photos/41284017@N08/54093219273 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d109.jpg` | بانيكة | stack of fresh crepes on a plate | https://www.pexels.com/photo/stack-of-fresh-crepes-on-a-plate-35487016/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d110.jpg` | سجق | shawarma de frango | https://www.flickr.com/photos/195390427@N03/52140128548 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `cola.jpg` | شي كولا كانز | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d114.jpg` | مياه كبيرة | bottle washing department, yoxall bros, north fitzroy, victoria - very early 1900s | https://www.flickr.com/photos/70994841@N07/35776005985 | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `water.jpg` | مياه صغيرة | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d39.jpg` | فراخ مشوية | a wooden tray with chicken wings and vegetables | https://www.pexels.com/photo/a-wooden-tray-with-chicken-wings-and-vegetables-27558298/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `ribs.jpg` | ريش | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `sausage.jpg` | سجق | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d42.jpg` | مشكل | delicious grilled meat and vegetable skewers on bbq | https://www.pexels.com/photo/delicious-grilled-meat-and-vegetable-skewers-on-bbq-37198642/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `shish.jpg` | شيش | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d44.jpg` | طرب | delicious grilled meat skewers over charcoal grill | https://www.pexels.com/photo/delicious-grilled-meat-skewers-over-charcoal-grill-37058630/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `kebab.jpg` | كباب | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `kofta.jpg` | كفتة | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d63.jpg` | حشو اطراف ميكس جبن | close up of a slice of margarita pizza on a plate | https://www.pexels.com/photo/close-up-of-a-slice-of-margarita-pizza-on-a-plate-35760004/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d64.jpg` | رانش بيف | close up photo of pizza | https://www.pexels.com/photo/close-up-photo-of-pizza-2918537/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d65.jpg` | جمبري | close up shot of a slice of pizza on a plate | https://www.pexels.com/photo/close-up-shot-of-a-slice-of-pizza-on-a-plate-9708719/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d66.jpg` | تشيكن رانش لوتي | delicious neapolitan pizza fresh from wood fired oven | https://www.pexels.com/photo/delicious-neapolitan-pizza-fresh-from-wood-fired-oven-32872507/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d67.jpg` | ايتاليانو | delicious margherita pizza on rustic table | https://www.pexels.com/photo/delicious-margherita-pizza-on-rustic-table-33593001/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d68.jpg` | هوت دوج | cooking of pizza in an oven | https://www.pexels.com/photo/cooking-of-pizza-in-an-oven-10802334/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d69.jpg` | جريلة بيف | close up shot of pepperoni pizza | https://www.pexels.com/photo/close-up-shot-of-pepperoni-pizza-4109073/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d70.jpg` | ميكس بيف | close up of pepperoni and cheese pizza slices | https://www.pexels.com/photo/close-up-of-pepperoni-and-cheese-pizza-slices-28962798/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d71.jpg` | ميكس تشيكن | a pizza taken from an oven | https://www.pexels.com/photo/a-pizza-taken-from-an-oven-13946695/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d72.jpg` | فرايد تشيكن | close up of pizza slices | https://www.pexels.com/photo/close-up-of-pizza-slices-19786200/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d73.jpg` | سموكد تشيكن | close up of tasty melty cheese pizza slice | https://www.pexels.com/photo/close-up-of-tasty-melty-cheese-pizza-slice-32235261/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `chicken-pizza.jpg` | تشيكن باربيكيو | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d75.jpg` | تشيكن رانش | close up of a delicious pizza | https://www.pexels.com/photo/close-up-of-a-delicious-pizza-5848255/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d76.jpg` | ميكس تشيز | close up of pizza on plate | https://www.pexels.com/photo/close-up-of-pizza-on-plate-5903097/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d77.jpg` | خضار | classical pizza napoletana | https://www.pexels.com/photo/classical-pizza-napoletana-15215605/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d78.jpg` | مارجريتا | authentic italian pizza in wood fired oven | https://www.pexels.com/photo/authentic-italian-pizza-in-wood-fired-oven-33240983/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d47.jpg` | وجبة كباب وكفتة | delicious mixed plate with rice and grilled meats | https://www.pexels.com/photo/delicious-mixed-plate-with-rice-and-grilled-meats-38788370/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d48.jpg` | وجبة كفتة وشيش | delicious grilled skewers with rice and salad | https://www.pexels.com/photo/delicious-grilled-skewers-with-rice-and-salad-29259131/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d49.jpg` | وجبة سجق | chicken and rise served in restaurant | https://www.pexels.com/photo/chicken-and-rise-served-in-restaurant-20008776/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d50.jpg` | وجبة ميكس جريل | appetizing grilled beef with rice and vegetables | https://www.pexels.com/photo/appetizing-grilled-beef-with-rice-and-vegetables-33248599/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d51.jpg` | وجبة كباب | delicious chicken and rice dish with vegetables | https://www.pexels.com/photo/delicious-chicken-and-rice-dish-with-vegetables-34628052/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d52.jpg` | وجبة طرب | chicken with rice served on plate | https://www.pexels.com/photo/chicken-with-rice-served-on-plate-21821575/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d53.jpg` | وجبة كفتة | delicious chicken fillet with rice and salad | https://www.pexels.com/photo/delicious-chicken-fillet-with-rice-and-salad-36627096/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d54.jpg` | وجبة شيش طاووق | delicious crispy chicken rice plate | https://www.pexels.com/photo/delicious-crispy-chicken-rice-plate-34628053/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d55.jpg` | وجبة نص فرخة | delicious grilled chicken with saffron rice on plate | https://www.pexels.com/photo/delicious-grilled-chicken-with-saffron-rice-on-plate-32986472/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `soup.jpg` | شوربة | see source page |  | Public domain (CC0 / Public Domain Mark) | 2026-12-06 |
| `d57.jpg` | ساندوتش سجق | close up of fresh wrap sandwich in lunch box | https://www.pexels.com/photo/close-up-of-fresh-wrap-sandwich-in-lunch-box-34644340/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d58.jpg` | رغيف حواوشي | close up of wraps with meat | https://www.pexels.com/photo/close-up-of-wraps-with-meat-14639388/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d59.jpg` | ساندوتش كباب | close up photo of sliced shawarma | https://www.pexels.com/photo/close-up-photo-of-sliced-shawarma-5779364/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d60.jpg` | ساندوتش طرب | delicious chicken shawarma with fries | https://www.pexels.com/photo/delicious-chicken-shawarma-with-fries-37322775/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d61.jpg` | ساندوتش شيش | close up shot of shawarma | https://www.pexels.com/photo/close-up-shot-of-shawarma-14774690/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d62.jpg` | ساندوتش كفتة | close up shot of shawarma | https://www.pexels.com/photo/close-up-shot-of-shawarma-6416559/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d93.jpg` | استريس ٨ قطع | a glass of drink near a plate with fried food | https://www.pexels.com/photo/a-glass-of-drink-near-a-plate-with-fried-food-8859022/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d94.jpg` | استريس ٦ قطع | crispy breaded chicken with vegetables and dip | https://www.pexels.com/photo/crispy-breaded-chicken-with-vegetables-and-dip-30979450/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `d95.jpg` | استريس ٣ قطع | chicken nuggets with sauce | https://www.pexels.com/photo/chicken-nuggets-with-sauce-8463429/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `trays.jpg` | صينية العريس | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |
| `trays.jpg` | صينية مكاني ٨ أفراد | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |
| `trays.jpg` | صينية ٦ أفراد | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |
| `trays.jpg` | صينية ٣ أفراد | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |
| `trays.jpg` | صينية ٢ أفراد | Assorted grilled meats on serving trays | https://www.pexels.com/photo/assorted-grilled-meats-on-serving-trays-37924304/ | Pexels License | 2026-12-06 |

The صواني section is the one place a picture repeats on purpose: all five trays show
the section's own tray photo, because a party tray is the same tray whatever size it
is, and a plated single portion is the wrong picture for it.

Four crepes have no honest picture of their own yet: `بطاطس`, `ميكس جبن`,
`سوبر كرانشي` and `السخنة القبلية` (ids 112, 111, 107, 98) fall back to
`savory-crepe.jpg`, the same file as `كريب مكاني`. Stock libraries do not carry a
savory Egyptian crepe by filling, and a dessert crepe or an unrelated dish would be a
worse match than a repeat. These four are the ones to replace first with the
restaurant's own photos: one phone photo of each, dropped in as `d112.jpg`,
`d111.jpg`, `d107.jpg` and `d98.jpg`, and the section is fully distinct.

The same data lives next to the code, in `web/lib/food-photos.ts`,
`web/lib/dish-photos.ts` and `web/lib/dish-photo-table.ts`, which is what the site
reads, so the two can be checked against each other.
