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
  `web/lib/food-photos.ts`, keyed by the dish id, and drop the file in `web/public/food/`.
  The category picture then applies to the rest of that section.
- **No picture for a dish:** leave the entry out. The card shows the dish name on
  cream paper with a red rule, which is the printed-menu look, not an empty box.
- When a photo is replaced, update its row here so the record stays true.

## The files

| File | What it shows | Source page | Licence | Taken |
| --- | --- | --- | --- | --- |
| `hero.jpg` | Mixed grill platter with fries | https://www.pexels.com/photo/delicious-mixed-grill-platter-with-fries-33233599/ | Pexels License (free to use, no attribution required) | 2026-12-06 |
| `trays.jpg` | Roast chicken and sauce on a tray | https://www.pexels.com/photo/roast-chicken-and-sauce-on-a-tray-8017999/ | Pexels License | 2026-12-06 |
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

The same data lives next to the code in `web/lib/food-photos.ts`, which is what the site
reads, so the two can be checked against each other.
