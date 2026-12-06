import type { Pool } from 'pg';

export type MenuVariant = {
  id: number;
  label: string;
  priceEgp: number;
};

export type MenuItem = {
  id: number;
  name: string;
  description: string;
  isNew: boolean;
  variants: MenuVariant[];
};

export type MenuCategory = {
  id: number;
  slug: string;
  name: string;
  note: string;
  items: MenuItem[];
};

type MenuRow = {
  category_id: number;
  slug: string;
  category_name: string;
  note: string;
  item_id: number;
  item_name: string;
  description: string;
  is_new: boolean;
  variant_id: number;
  label: string;
  price_egp: string;
};

/**
 * The whole menu, shaped the way the printed one reads: categories in their own
 * order with their printed note, items in printed order, and one price per
 * variant. An item with no variant has no price, so it cannot be ordered and does
 * not appear here.
 */
export async function listMenu(pool: Pool): Promise<MenuCategory[]> {
  const { rows } = await pool.query<MenuRow>(
    `SELECT c.id AS category_id, c.slug, c.name AS category_name, c.note,
            i.id AS item_id, i.name AS item_name, i.description, i.is_new,
            v.id AS variant_id, v.label, v.price_egp
       FROM menu_categories c
       JOIN menu_items i ON i.category_id = c.id AND i.is_available = TRUE
       JOIN menu_item_variants v ON v.menu_item_id = i.id
      ORDER BY c.position, i.position, v.position`,
  );

  const categories: MenuCategory[] = [];
  const itemsById = new Map<number, MenuItem>();

  for (const row of rows) {
    let category = categories.at(-1);
    if (!category || category.id !== row.category_id) {
      category = { id: row.category_id, slug: row.slug, name: row.category_name, note: row.note, items: [] };
      categories.push(category);
    }

    let item = itemsById.get(row.item_id);
    if (!item) {
      item = {
        id: row.item_id,
        name: row.item_name,
        description: row.description,
        isNew: row.is_new,
        variants: [],
      };
      itemsById.set(row.item_id, item);
      category.items.push(item);
    }

    item.variants.push({ id: row.variant_id, label: row.label, priceEgp: Number(row.price_egp) });
  }

  return categories;
}
