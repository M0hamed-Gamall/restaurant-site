import { describe, expect, it } from 'vitest';
import type { Pool } from 'pg';
import { createTestPool } from './helpers.js';

/**
 * The printed menu is fixed data, so it ships as a migration. These checks catch a
 * typo in that file: a dropped row, a wrong price, a variant that lost its label.
 */
let pool: Pool;

async function priceOf(categorySlug: string, itemName: string, label: string): Promise<number> {
  const { rows } = await pool.query<{ price_egp: string }>(
    `SELECT v.price_egp
       FROM menu_item_variants v
       JOIN menu_items i ON i.id = v.menu_item_id
       JOIN menu_categories c ON c.id = i.category_id
      WHERE c.slug = $1 AND i.name = $2 AND v.label = $3`,
    [categorySlug, itemName, label],
  );
  expect(rows).toHaveLength(1);
  return Number(rows[0].price_egp);
}

async function count(sql: string): Promise<number> {
  const { rows } = await pool.query<{ count: number }>(sql);
  return rows[0].count;
}

describe('the menu from the printed pages', () => {
  it('has every category, item and price from the two pages', async () => {
    pool = await createTestPool();

    expect(await count('SELECT count(*)::int AS count FROM menu_categories')).toBe(11);
    expect(await count('SELECT count(*)::int AS count FROM menu_items')).toBe(94);
    expect(await count('SELECT count(*)::int AS count FROM menu_item_variants')).toBe(154);
    expect(await count('SELECT count(*)::int AS count FROM menu_items WHERE is_new')).toBe(11);

    await pool.end();
  });

  it('keeps the printed order of the categories', async () => {
    pool = await createTestPool();

    const { rows } = await pool.query<{ name: string }>(
      'SELECT name FROM menu_categories ORDER BY position',
    );
    expect(rows.map((row) => row.name)).toEqual([
      'الصواني',
      'المقبلات',
      'مشويات بالوزن',
      'وجبات أرز',
      'سندوتشات',
      'بيتزا',
      'برجر بيف',
      'برجر تشيكن',
      'وجبات الاستربس',
      'كريبات',
      'المشروبات',
    ]);

    await pool.end();
  });

  it('prices the sizes the way the pages do', async () => {
    pool = await createTestPool();

    expect(await priceOf('grills', 'كباب', 'كيلو')).toBe(1000);
    expect(await priceOf('grills', 'كفتة', 'ربع')).toBe(210);
    expect(await priceOf('grills', 'فراخ مشوية', 'فرخة كاملة')).toBe(300);
    expect(await priceOf('pizza', 'مارجريتا', 'S')).toBe(120);
    expect(await priceOf('pizza', 'جمبري', 'S')).toBe(270);
    expect(await priceOf('pizza', 'جمبري', 'M')).toBe(370);
    expect(await priceOf('pizza', 'جمبري', 'L')).toBe(520);
    expect(await priceOf('pizza', 'حشو اطراف ميكس جبن', 'L')).toBe(50);
    expect(await priceOf('beef-burger', 'كلاسيك بيف', '٤٠٠ جرام')).toBe(200);
    expect(await priceOf('chicken-burger', 'سويت شيلي تشيكن', '٢ قطع فليه')).toBe(230);
    expect(await priceOf('chicken-burger', 'مايتي زينجر', 'قطعة فليه')).toBe(160);
    expect(await priceOf('trays', 'صينية ٢ فرد', '')).toBe(520);
    expect(await priceOf('crepes', 'السخنة القبلية', '')).toBe(200);
    expect(await priceOf('trays', 'صينية مكاني ٨ أفراد', '')).toBe(3350);
    expect(await priceOf('appetizers', 'أرز بسمتي سادة', 'كبير')).toBe(75);

    await pool.end();
  });

  it('carries the printed note on the grilled meat section', async () => {
    pool = await createTestPool();

    const { rows } = await pool.query<{ note: string }>(
      `SELECT note FROM menu_categories WHERE slug = 'grills'`,
    );
    expect(rows[0].note).toBe('الطلب يقدم مع (عيش + سلطة + طحينة + مخلل)');

    await pool.end();
  });
});
