-- The menu, checked line by line against the printed pages
--
-- A second pass over the paper menu found a few places where the site had drifted
-- from it: three section headings that lost their definite article or their plural,
-- four dish names spelled differently, one pizza size priced twenty pounds too high,
-- a "NEW" flash on a dish the page does not flag, and one dish out of the printed
-- order. Everything is updated in place, so order history keeps pointing at the same
-- rows and nothing a customer already bought changes.

-- 1. Section headings, as printed.
UPDATE menu_categories SET name = 'الصواني' WHERE slug = 'trays';
UPDATE menu_categories SET name = 'كريبات' WHERE slug = 'crepes';
UPDATE menu_categories SET name = 'وجبات الاستربس' WHERE slug = 'strips';

-- 2. Dish names, as printed.
UPDATE menu_items SET name = 'صينية ٢ فرد'
 WHERE name = 'صينية ٢ أفراد'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'trays');

UPDATE menu_items SET name = 'ستربس فرايز'
 WHERE name = 'ستريس فرايز'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'appetizers');

UPDATE menu_items SET name = '٣ قطع استربس'
 WHERE name = 'استريس ٣ قطع'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'strips');

UPDATE menu_items SET name = '٦ قطع استربس'
 WHERE name = 'استريس ٦ قطع'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'strips');

UPDATE menu_items SET name = '٨ قطع استربس'
 WHERE name = 'استريس ٨ قطع'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'strips');

UPDATE menu_items SET name = 'مايتي زينجر'
 WHERE name = 'مايتي زنجر'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'chicken-burger');

-- 3. جمبري large is 250 on the page, not 270.
UPDATE menu_item_variants SET price_egp = 250
 WHERE label = 'L'
   AND menu_item_id = (
     SELECT i.id FROM menu_items i
     JOIN menu_categories c ON c.id = i.category_id
     WHERE c.slug = 'pizza' AND i.name = 'جمبري'
   );

-- 4. فرايز carries no NEW flash on the page.
UPDATE menu_items SET is_new = FALSE
 WHERE name = 'فرايز'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'appetizers');

-- 5. سببيشيال فرايز sits after ريزو on the page, not before أرز بسمتي.
UPDATE menu_items SET position = 8
 WHERE name = 'أرز بسمتي سادة'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'appetizers');
UPDATE menu_items SET position = 9
 WHERE name = 'ريزو'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'appetizers');
UPDATE menu_items SET position = 10
 WHERE name = 'سببيشيال فرايز'
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'appetizers');
