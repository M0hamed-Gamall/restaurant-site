-- Makani menu, first slice: sandwiches, appetizers and drinks.
-- This file only inserts. src/seed.ts runs it once, when menu_items is empty.
-- Prices in EGP, taken from the printed menu. Items that the menu prices in two
-- columns (sandwich vs meal, quarter vs half kilo, pizza sizes) are not here yet;
-- the schema carries one price per item, so those need a variant model first.
INSERT INTO menu_items (name, description, price_egp, category) VALUES
  ('ساندوتش كفتة', '', 95.00, 'سندوتشات'),
  ('ساندوتش شيش', '', 85.00, 'سندوتشات'),
  ('ساندوتش طرب', '', 120.00, 'سندوتشات'),
  ('ساندوتش كباب', '', 130.00, 'سندوتشات'),
  ('رغيف حواوشي', '', 50.00, 'سندوتشات'),
  ('ساندوتش سجق', '', 100.00, 'سندوتشات'),
  ('شوربة', '', 25.00, 'سندوتشات'),

  ('فرايز', '', 40.00, 'المقبلات'),
  ('فرايز تشيلي', '', 70.00, 'المقبلات'),
  ('فرايز هالبينو', '', 85.00, 'المقبلات'),
  ('فريسكاس', '', 50.00, 'المقبلات'),
  ('فرايز تشيز', '', 60.00, 'المقبلات'),
  ('ستريس فرايز', '', 100.00, 'المقبلات'),
  ('تكساس فرايز', '', 130.00, 'المقبلات'),
  ('سببيشيال فرايز', '', 130.00, 'المقبلات'),
  ('موتزاريلا ستيكس ٤ قطع', '', 80.00, 'المقبلات'),
  ('أرز بسمتي سادة - صغير', '', 45.00, 'المقبلات'),
  ('أرز بسمتي سادة - كبير', '', 75.00, 'المقبلات'),

  ('مياه صغيرة', '', 10.00, 'المشروبات'),
  ('مياه كبيرة', '', 15.00, 'المشروبات'),
  ('شي كولا كانز', '', 25.00, 'المشروبات');
