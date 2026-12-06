-- The full printed menu replaces the placeholder slice from 001.
--
-- Two things the first schema could not express:
--   * categories need their own table, because the menu shows them in a fixed
--     order and some of them carry a printed note;
--   * most items are sold in sizes (S/M/L, quarter/half/kilo, single/double), so a
--     price belongs to a variant, not to the item.

CREATE TABLE IF NOT EXISTS menu_categories (
  id       SERIAL PRIMARY KEY,
  slug     TEXT NOT NULL UNIQUE,
  name     TEXT NOT NULL,
  note     TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL
);

ALTER TABLE menu_items
  ADD COLUMN category_id INTEGER REFERENCES menu_categories (id),
  ADD COLUMN position INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN is_new BOOLEAN NOT NULL DEFAULT FALSE;

-- Prices move to menu_item_variants, and the category text becomes a foreign key.
ALTER TABLE menu_items DROP COLUMN price_egp;
ALTER TABLE menu_items DROP COLUMN category;

CREATE TABLE IF NOT EXISTS menu_item_variants (
  id           SERIAL PRIMARY KEY,
  menu_item_id INTEGER NOT NULL REFERENCES menu_items (id) ON DELETE CASCADE,
  label        TEXT NOT NULL DEFAULT '',
  price_egp    NUMERIC(10, 2) NOT NULL CHECK (price_egp >= 0),
  position     INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS menu_item_variants_item_idx ON menu_item_variants (menu_item_id);

-- An order line now records which size was bought, and keeps the printed label so
-- an old order still reads correctly if the menu changes again.
ALTER TABLE order_items
  ADD COLUMN menu_item_variant_id INTEGER REFERENCES menu_item_variants (id),
  ADD COLUMN variant_label TEXT NOT NULL DEFAULT '';

-- Drop the placeholder menu. A row an order already points at stays, hidden, so
-- order history still resolves; everything else goes.
DELETE FROM menu_items WHERE id NOT IN (SELECT menu_item_id FROM order_items);
UPDATE menu_items SET is_available = FALSE;

INSERT INTO menu_categories (slug, name, note, position) VALUES
  ('trays', 'صواني', '', 1),
  ('appetizers', 'المقبلات', '', 2),
  ('grills', 'مشويات بالوزن', 'الطلب يقدم مع (عيش + سلطة + طحينة + مخلل)', 3),
  ('rice-meals', 'وجبات أرز', '', 4),
  ('sandwiches', 'سندوتشات', '', 5),
  ('pizza', 'بيتزا', '', 6),
  ('beef-burger', 'برجر بيف', '٢٠٠ جرام / ٤٠٠ جرام', 7),
  ('chicken-burger', 'برجر تشيكن', 'قطعة فليه / ٢ قطع فليه', 8),
  ('strips', 'وجبات استريس', '', 9),
  ('crepes', 'كريب', '', 10),
  ('drinks', 'المشروبات', '', 11);

INSERT INTO menu_items (category_id, name, position, is_new)
SELECT c.id, v.name, v.position, v.is_new
FROM (VALUES
  ('trays', 'صينية ٢ أفراد', 1, TRUE),
  ('trays', 'صينية ٣ أفراد', 2, FALSE),
  ('trays', 'صينية ٦ أفراد', 3, FALSE),
  ('trays', 'صينية مكاني ٨ أفراد', 4, FALSE),
  ('trays', 'صينية العريس', 5, TRUE),

  ('appetizers', 'فرايز', 1, TRUE),
  ('appetizers', 'فرايز تشيلي', 2, TRUE),
  ('appetizers', 'فرايز هالبينو', 3, FALSE),
  ('appetizers', 'فريسكاس', 4, FALSE),
  ('appetizers', 'فرايز تشيز', 5, FALSE),
  ('appetizers', 'ستريس فرايز', 6, FALSE),
  ('appetizers', 'تكساس فرايز', 7, FALSE),
  ('appetizers', 'سببيشيال فرايز', 8, TRUE),
  ('appetizers', 'أرز بسمتي سادة', 9, FALSE),
  ('appetizers', 'ريزو', 10, FALSE),
  ('appetizers', 'كلو سلو (سلطه)', 11, FALSE),
  ('appetizers', 'موتزاريلا ستيكس ٤ قطع', 12, FALSE),

  ('grills', 'كفتة', 1, FALSE),
  ('grills', 'كباب', 2, FALSE),
  ('grills', 'طرب', 3, FALSE),
  ('grills', 'شيش', 4, FALSE),
  ('grills', 'مشكل', 5, FALSE),
  ('grills', 'سجق', 6, FALSE),
  ('grills', 'ريش', 7, TRUE),
  ('grills', 'فراخ مشوية', 8, FALSE),

  ('rice-meals', 'وجبة نص فرخة', 1, FALSE),
  ('rice-meals', 'وجبة شيش طاووق', 2, FALSE),
  ('rice-meals', 'وجبة كفتة', 3, FALSE),
  ('rice-meals', 'وجبة طرب', 4, FALSE),
  ('rice-meals', 'وجبة كباب', 5, FALSE),
  ('rice-meals', 'وجبة ميكس جريل', 6, FALSE),
  ('rice-meals', 'وجبة سجق', 7, FALSE),
  ('rice-meals', 'وجبة كفتة وشيش', 8, FALSE),
  ('rice-meals', 'وجبة كباب وكفتة', 9, TRUE),

  ('sandwiches', 'ساندوتش كفتة', 1, FALSE),
  ('sandwiches', 'ساندوتش شيش', 2, FALSE),
  ('sandwiches', 'ساندوتش طرب', 3, FALSE),
  ('sandwiches', 'ساندوتش كباب', 4, FALSE),
  ('sandwiches', 'رغيف حواوشي', 5, FALSE),
  ('sandwiches', 'ساندوتش سجق', 6, FALSE),
  ('sandwiches', 'شوربة', 7, TRUE),

  ('pizza', 'مارجريتا', 1, FALSE),
  ('pizza', 'خضار', 2, FALSE),
  ('pizza', 'ميكس تشيز', 3, FALSE),
  ('pizza', 'تشيكن رانش', 4, FALSE),
  ('pizza', 'تشيكن باربيكيو', 5, FALSE),
  ('pizza', 'سموكد تشيكن', 6, FALSE),
  ('pizza', 'فرايد تشيكن', 7, FALSE),
  ('pizza', 'ميكس تشيكن', 8, FALSE),
  ('pizza', 'ميكس بيف', 9, FALSE),
  ('pizza', 'جريلة بيف', 10, FALSE),
  ('pizza', 'هوت دوج', 11, FALSE),
  ('pizza', 'ايتاليانو', 12, FALSE),
  ('pizza', 'تشيكن رانش لوتي', 13, FALSE),
  ('pizza', 'جمبري', 14, FALSE),
  ('pizza', 'رانش بيف', 15, FALSE),
  ('pizza', 'حشو اطراف ميكس جبن', 16, FALSE),

  ('beef-burger', 'كلاسيك بيف', 1, FALSE),
  ('beef-burger', 'باربيكيو بيف', 2, FALSE),
  ('beef-burger', 'تشيز بيف', 3, FALSE),
  ('beef-burger', 'بيج تيستي', 4, FALSE),
  ('beef-burger', 'الروقان', 5, FALSE),

  ('chicken-burger', 'كلاسيك تشيكن', 1, TRUE),
  ('chicken-burger', 'مايتي زنجر', 2, FALSE),
  ('chicken-burger', 'رانش تشيكن', 3, FALSE),
  ('chicken-burger', 'باربيكيو تشيكن', 4, FALSE),
  ('chicken-burger', 'تشيز تشيكن', 5, FALSE),
  ('chicken-burger', 'سويت شيلي تشيكن', 6, FALSE),
  ('chicken-burger', 'تشيكن راب', 7, FALSE),
  ('chicken-burger', 'ميني تشيكن أطفال', 8, FALSE),
  ('chicken-burger', 'ميني بيف أطفال', 9, FALSE),

  ('strips', 'استريس ٣ قطع', 1, FALSE),
  ('strips', 'استريس ٦ قطع', 2, FALSE),
  ('strips', 'استريس ٨ قطع', 3, FALSE),

  ('crepes', 'بطاطس', 1, FALSE),
  ('crepes', 'ميكس جبن', 2, FALSE),
  ('crepes', 'سجق', 3, FALSE),
  ('crepes', 'بانيكة', 4, FALSE),
  ('crepes', 'كرسبي', 5, FALSE),
  ('crepes', 'سوبر كرانشي', 6, FALSE),
  ('crepes', 'شيش', 7, FALSE),
  ('crepes', 'زنجر', 8, FALSE),
  ('crepes', 'كفتة', 9, FALSE),
  ('crepes', 'ميكس فراخ', 10, FALSE),
  ('crepes', 'ميكس لحوم', 11, FALSE),
  ('crepes', 'كريب مكاني', 12, FALSE),
  ('crepes', 'هوت دوج', 13, FALSE),
  ('crepes', 'كوردن بلو', 14, FALSE),
  ('crepes', 'السخنة القبلية', 15, TRUE),
  ('crepes', 'كريب الحراق', 16, TRUE),
  ('crepes', 'تشيكن شيدر', 17, TRUE),

  ('drinks', 'مياه صغيرة', 1, FALSE),
  ('drinks', 'مياه كبيرة', 2, FALSE),
  ('drinks', 'شي كولا كانز', 3, FALSE)
) AS v(category_slug, name, position, is_new)
JOIN menu_categories c ON c.slug = v.category_slug;

INSERT INTO menu_item_variants (menu_item_id, label, price_egp, position)
SELECT i.id, v.label, v.price, v.position
FROM (VALUES
  ('trays', 'صينية ٢ أفراد', '', 520, 1),
  ('trays', 'صينية ٣ أفراد', '', 1750, 1),
  ('trays', 'صينية ٦ أفراد', '', 2100, 1),
  ('trays', 'صينية مكاني ٨ أفراد', '', 3350, 1),
  ('trays', 'صينية العريس', '', 1600, 1),

  ('appetizers', 'فرايز', '', 40, 1),
  ('appetizers', 'فرايز تشيلي', '', 70, 1),
  ('appetizers', 'فرايز هالبينو', '', 85, 1),
  ('appetizers', 'فريسكاس', '', 50, 1),
  ('appetizers', 'فرايز تشيز', '', 60, 1),
  ('appetizers', 'ستريس فرايز', '', 100, 1),
  ('appetizers', 'تكساس فرايز', '', 130, 1),
  ('appetizers', 'سببيشيال فرايز', '', 130, 1),
  ('appetizers', 'أرز بسمتي سادة', 'صغير', 45, 1),
  ('appetizers', 'أرز بسمتي سادة', 'كبير', 75, 2),
  ('appetizers', 'ريزو', '', 120, 1),
  ('appetizers', 'كلو سلو (سلطه)', 'صغير', 25, 1),
  ('appetizers', 'كلو سلو (سلطه)', 'كبير', 50, 2),
  ('appetizers', 'موتزاريلا ستيكس ٤ قطع', '', 80, 1),

  ('grills', 'كفتة', 'ربع', 210, 1),
  ('grills', 'كفتة', 'نص', 300, 2),
  ('grills', 'كفتة', 'كيلو', 850, 3),
  ('grills', 'كباب', 'ربع', 250, 1),
  ('grills', 'كباب', 'نص', 500, 2),
  ('grills', 'كباب', 'كيلو', 1000, 3),
  ('grills', 'طرب', 'ربع', 240, 1),
  ('grills', 'طرب', 'نص', 475, 2),
  ('grills', 'طرب', 'كيلو', 950, 3),
  ('grills', 'شيش', 'ربع', 100, 1),
  ('grills', 'شيش', 'نص', 325, 2),
  ('grills', 'شيش', 'كيلو', 650, 3),
  ('grills', 'مشكل', 'ربع', 210, 1),
  ('grills', 'مشكل', 'نص', 300, 2),
  ('grills', 'مشكل', 'كيلو', 850, 3),
  ('grills', 'سجق', 'ربع', 170, 1),
  ('grills', 'سجق', 'نص', 350, 2),
  ('grills', 'سجق', 'كيلو', 700, 3),
  ('grills', 'ريش', 'ربع', 250, 1),
  ('grills', 'ريش', 'نص', 500, 2),
  ('grills', 'ريش', 'كيلو', 1000, 3),
  ('grills', 'فراخ مشوية', 'نص فرخة', 150, 1),
  ('grills', 'فراخ مشوية', 'فرخة كاملة', 300, 2),

  ('rice-meals', 'وجبة نص فرخة', '', 60, 1),
  ('rice-meals', 'وجبة شيش طاووق', '', 60, 1),
  ('rice-meals', 'وجبة كفتة', '', 220, 1),
  ('rice-meals', 'وجبة طرب', '', 250, 1),
  ('rice-meals', 'وجبة كباب', '', 270, 1),
  ('rice-meals', 'وجبة ميكس جريل', '', 320, 1),
  ('rice-meals', 'وجبة سجق', '', 200, 1),
  ('rice-meals', 'وجبة كفتة وشيش', '', 200, 1),
  ('rice-meals', 'وجبة كباب وكفتة', '', 260, 1),

  ('sandwiches', 'ساندوتش كفتة', '', 95, 1),
  ('sandwiches', 'ساندوتش شيش', '', 85, 1),
  ('sandwiches', 'ساندوتش طرب', '', 120, 1),
  ('sandwiches', 'ساندوتش كباب', '', 130, 1),
  ('sandwiches', 'رغيف حواوشي', '', 50, 1),
  ('sandwiches', 'ساندوتش سجق', '', 100, 1),
  ('sandwiches', 'شوربة', '', 25, 1),

  ('pizza', 'مارجريتا', 'S', 120, 1),
  ('pizza', 'مارجريتا', 'M', 170, 2),
  ('pizza', 'مارجريتا', 'L', 210, 3),
  ('pizza', 'خضار', 'S', 130, 1),
  ('pizza', 'خضار', 'M', 180, 2),
  ('pizza', 'خضار', 'L', 220, 3),
  ('pizza', 'ميكس تشيز', 'S', 140, 1),
  ('pizza', 'ميكس تشيز', 'M', 190, 2),
  ('pizza', 'ميكس تشيز', 'L', 230, 3),
  ('pizza', 'تشيكن رانش', 'S', 150, 1),
  ('pizza', 'تشيكن رانش', 'M', 200, 2),
  ('pizza', 'تشيكن رانش', 'L', 250, 3),
  ('pizza', 'تشيكن باربيكيو', 'S', 150, 1),
  ('pizza', 'تشيكن باربيكيو', 'M', 200, 2),
  ('pizza', 'تشيكن باربيكيو', 'L', 250, 3),
  ('pizza', 'سموكد تشيكن', 'S', 160, 1),
  ('pizza', 'سموكد تشيكن', 'M', 210, 2),
  ('pizza', 'سموكد تشيكن', 'L', 260, 3),
  ('pizza', 'فرايد تشيكن', 'S', 160, 1),
  ('pizza', 'فرايد تشيكن', 'M', 210, 2),
  ('pizza', 'فرايد تشيكن', 'L', 260, 3),
  ('pizza', 'ميكس تشيكن', 'S', 160, 1),
  ('pizza', 'ميكس تشيكن', 'M', 210, 2),
  ('pizza', 'ميكس تشيكن', 'L', 260, 3),
  ('pizza', 'ميكس بيف', 'S', 170, 1),
  ('pizza', 'ميكس بيف', 'M', 220, 2),
  ('pizza', 'ميكس بيف', 'L', 270, 3),
  ('pizza', 'جريلة بيف', 'S', 170, 1),
  ('pizza', 'جريلة بيف', 'M', 220, 2),
  ('pizza', 'جريلة بيف', 'L', 270, 3),
  ('pizza', 'هوت دوج', 'S', 160, 1),
  ('pizza', 'هوت دوج', 'M', 210, 2),
  ('pizza', 'هوت دوج', 'L', 260, 3),
  ('pizza', 'ايتاليانو', 'S', 170, 1),
  ('pizza', 'ايتاليانو', 'M', 220, 2),
  ('pizza', 'ايتاليانو', 'L', 270, 3),
  ('pizza', 'تشيكن رانش لوتي', 'S', 170, 1),
  ('pizza', 'تشيكن رانش لوتي', 'M', 220, 2),
  ('pizza', 'تشيكن رانش لوتي', 'L', 270, 3),
  ('pizza', 'جمبري', 'S', 170, 1),
  ('pizza', 'جمبري', 'M', 220, 2),
  ('pizza', 'جمبري', 'L', 270, 3),
  ('pizza', 'رانش بيف', 'S', 240, 1),
  ('pizza', 'رانش بيف', 'M', 290, 2),
  ('pizza', 'رانش بيف', 'L', 370, 3),
  ('pizza', 'حشو اطراف ميكس جبن', 'S', 30, 1),
  ('pizza', 'حشو اطراف ميكس جبن', 'M', 40, 2),
  ('pizza', 'حشو اطراف ميكس جبن', 'L', 50, 3),

  ('beef-burger', 'كلاسيك بيف', '٢٠٠ جرام', 150, 1),
  ('beef-burger', 'كلاسيك بيف', '٤٠٠ جرام', 200, 2),
  ('beef-burger', 'باربيكيو بيف', '٢٠٠ جرام', 170, 1),
  ('beef-burger', 'باربيكيو بيف', '٤٠٠ جرام', 220, 2),
  ('beef-burger', 'تشيز بيف', '٢٠٠ جرام', 180, 1),
  ('beef-burger', 'تشيز بيف', '٤٠٠ جرام', 230, 2),
  ('beef-burger', 'بيج تيستي', '٢٠٠ جرام', 170, 1),
  ('beef-burger', 'بيج تيستي', '٤٠٠ جرام', 220, 2),
  ('beef-burger', 'الروقان', '٢٠٠ جرام', 170, 1),
  ('beef-burger', 'الروقان', '٤٠٠ جرام', 220, 2),

  ('chicken-burger', 'كلاسيك تشيكن', 'قطعة فليه', 150, 1),
  ('chicken-burger', 'كلاسيك تشيكن', '٢ قطع فليه', 200, 2),
  ('chicken-burger', 'مايتي زنجر', 'قطعة فليه', 160, 1),
  ('chicken-burger', 'مايتي زنجر', '٢ قطع فليه', 210, 2),
  ('chicken-burger', 'رانش تشيكن', 'قطعة فليه', 160, 1),
  ('chicken-burger', 'رانش تشيكن', '٢ قطع فليه', 210, 2),
  ('chicken-burger', 'باربيكيو تشيكن', 'قطعة فليه', 170, 1),
  ('chicken-burger', 'باربيكيو تشيكن', '٢ قطع فليه', 220, 2),
  ('chicken-burger', 'تشيز تشيكن', 'قطعة فليه', 180, 1),
  ('chicken-burger', 'تشيز تشيكن', '٢ قطع فليه', 230, 2),
  ('chicken-burger', 'سويت شيلي تشيكن', 'قطعة فليه', 180, 1),
  ('chicken-burger', 'سويت شيلي تشيكن', '٢ قطع فليه', 230, 2),
  ('chicken-burger', 'تشيكن راب', '', 130, 1),
  ('chicken-burger', 'ميني تشيكن أطفال', '', 110, 1),
  ('chicken-burger', 'ميني بيف أطفال', '', 100, 1),

  ('strips', 'استريس ٣ قطع', '', 180, 1),
  ('strips', 'استريس ٦ قطع', '', 330, 1),
  ('strips', 'استريس ٨ قطع', '', 450, 1),

  ('crepes', 'بطاطس', '', 110, 1),
  ('crepes', 'ميكس جبن', '', 120, 1),
  ('crepes', 'سجق', '', 140, 1),
  ('crepes', 'بانيكة', '', 115, 1),
  ('crepes', 'كرسبي', '', 150, 1),
  ('crepes', 'سوبر كرانشي', '', 120, 1),
  ('crepes', 'شيش', '', 120, 1),
  ('crepes', 'زنجر', '', 150, 1),
  ('crepes', 'كفتة', '', 150, 1),
  ('crepes', 'ميكس فراخ', '', 160, 1),
  ('crepes', 'ميكس لحوم', '', 180, 1),
  ('crepes', 'كريب مكاني', '', 180, 1),
  ('crepes', 'هوت دوج', '', 160, 1),
  ('crepes', 'كوردن بلو', '', 150, 1),
  ('crepes', 'السخنة القبلية', '', 200, 1),
  ('crepes', 'كريب الحراق', '', 180, 1),
  ('crepes', 'تشيكن شيدر', '', 170, 1),

  ('drinks', 'مياه صغيرة', '', 10, 1),
  ('drinks', 'مياه كبيرة', '', 15, 1),
  ('drinks', 'شي كولا كانز', '', 25, 1)
) AS v(category_slug, item_name, label, price, position)
JOIN menu_categories c ON c.slug = v.category_slug
JOIN menu_items i ON i.category_id = c.id AND i.name = v.item_name;
