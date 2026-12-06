-- 1. These two pizzas are not on the printed menu. Hide them from customers but keep the
--    rows so past orders still resolve their lines.
UPDATE menu_items SET is_available = FALSE
 WHERE name IN ('رانش بيف', 'تشيكن رانش لوتي')
   AND category_id = (SELECT id FROM menu_categories WHERE slug = 'pizza');

-- 2. جمبري prints 270 / 370 / 520 for S / M / L (the earlier 250 was a misread).
UPDATE menu_item_variants SET price_egp = 270
 WHERE label = 'S'
   AND menu_item_id = (SELECT i.id FROM menu_items i JOIN menu_categories c ON c.id = i.category_id WHERE c.slug = 'pizza' AND i.name = 'جمبري');
UPDATE menu_item_variants SET price_egp = 370
 WHERE label = 'M'
   AND menu_item_id = (SELECT i.id FROM menu_items i JOIN menu_categories c ON c.id = i.category_id WHERE c.slug = 'pizza' AND i.name = 'جمبري');
UPDATE menu_item_variants SET price_egp = 520
 WHERE label = 'L'
   AND menu_item_id = (SELECT i.id FROM menu_items i JOIN menu_categories c ON c.id = i.category_id WHERE c.slug = 'pizza' AND i.name = 'جمبري');
