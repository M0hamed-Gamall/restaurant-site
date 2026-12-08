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

export type AdminMenuVariant = MenuVariant & { position: number };

export type AdminMenuItem = {
  id: number;
  name: string;
  description: string;
  isNew: boolean;
  isAvailable: boolean;
  position: number;
  variants: AdminMenuVariant[];
};

export type AdminMenuCategory = {
  id: number;
  slug: string;
  name: string;
  note: string;
  position: number;
  items: AdminMenuItem[];
};

type AdminMenuRow = Omit<MenuRow, 'item_id' | 'variant_id' | 'price_egp'> & {
  category_position: number;
  item_id: number | null;
  item_position: number | null;
  variant_id: number | null;
  variant_position: number | null;
  price_egp: string | null;
  is_available: boolean;
};

/**
 * The whole menu as staff see it: hidden items and items with no price included,
 * so the admin screen can bring a dish back or finish one that was never priced.
 * Customers only ever see listMenu above.
 */
export async function listMenuForAdmin(pool: Pool): Promise<AdminMenuCategory[]> {
  const { rows } = await pool.query<AdminMenuRow>(
    `SELECT c.id AS category_id, c.slug, c.name AS category_name, c.note, c.position AS category_position,
            i.id AS item_id, i.name AS item_name, i.description, i.is_new, i.is_available,
            i.position AS item_position,
            v.id AS variant_id, v.label, v.price_egp, v.position AS variant_position
       FROM menu_categories c
       LEFT JOIN menu_items i ON i.category_id = c.id
       LEFT JOIN menu_item_variants v ON v.menu_item_id = i.id
      ORDER BY c.position, i.position, v.position`,
  );

  const categories: AdminMenuCategory[] = [];
  const itemsById = new Map<number, AdminMenuItem>();

  for (const row of rows) {
    let category = categories.at(-1);
    if (!category || category.id !== row.category_id) {
      category = {
        id: row.category_id,
        slug: row.slug,
        name: row.category_name,
        note: row.note,
        position: row.category_position,
        items: [],
      };
      categories.push(category);
    }

    if (row.item_id === null) continue;

    let item = itemsById.get(row.item_id);
    if (!item) {
      item = {
        id: row.item_id,
        name: row.item_name,
        description: row.description,
        isNew: row.is_new,
        isAvailable: row.is_available,
        position: row.item_position ?? 0,
        variants: [],
      };
      itemsById.set(row.item_id, item);
      category.items.push(item);
    }

    if (row.variant_id !== null) {
      item.variants.push({
        id: row.variant_id,
        label: row.label,
        priceEgp: Number(row.price_egp),
        position: row.variant_position ?? 0,
      });
    }
  }

  return categories;
}

async function nextPosition(pool: Pool, table: string, where: string, params: unknown[]): Promise<number> {
  const { rows } = await pool.query<{ max: number | null }>(
    `SELECT max(position) AS max FROM ${table} WHERE ${where}`,
    params,
  );
  return (rows[0]?.max ?? 0) + 1;
}

export async function categoryExists(pool: Pool, id: number): Promise<boolean> {
  const { rows } = await pool.query('SELECT id FROM menu_categories WHERE id = $1', [id]);
  return rows.length > 0;
}

export async function itemExists(pool: Pool, id: number): Promise<boolean> {
  const { rows } = await pool.query('SELECT id FROM menu_items WHERE id = $1', [id]);
  return rows.length > 0;
}

export async function createCategory(
  pool: Pool,
  input: { slug: string; name: string; note: string },
): Promise<{ id: number; slug: string; name: string; note: string; position: number } | null> {
  const existing = await pool.query('SELECT id FROM menu_categories WHERE slug = $1', [input.slug]);
  if (existing.rows.length > 0) return null;
  const position = await nextPosition(pool, 'menu_categories', 'TRUE', []);
  const { rows } = await pool.query(
    `INSERT INTO menu_categories (slug, name, note, position)
     VALUES ($1, $2, $3, $4)
     RETURNING id, slug, name, note, position`,
    [input.slug, input.name, input.note, position],
  );
  return rows[0] ?? null;
}

export async function updateCategory(
  pool: Pool,
  id: number,
  input: { name?: string; note?: string; position?: number },
): Promise<boolean> {
  const fields: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) {
    params.push(input.name);
    fields.push(`name = $${params.length}`);
  }
  if (input.note !== undefined) {
    params.push(input.note);
    fields.push(`note = $${params.length}`);
  }
  if (input.position !== undefined) {
    params.push(input.position);
    fields.push(`position = $${params.length}`);
  }
  if (fields.length === 0) return false;
  params.push(id);
  const { rowCount } = await pool.query(
    `UPDATE menu_categories SET ${fields.join(', ')} WHERE id = $${params.length}`,
    params,
  );
  return (rowCount ?? 0) > 0;
}

/** A category with dishes in it stays put: delete the dishes (or move them) first. */
export async function deleteCategory(pool: Pool, id: number): Promise<'deleted' | 'has-items' | 'missing'> {
  const { rows } = await pool.query<{ count: number }>(
    'SELECT count(*)::int AS count FROM menu_items WHERE category_id = $1',
    [id],
  );
  if ((rows[0]?.count ?? 0) > 0) return 'has-items';
  const { rowCount } = await pool.query('DELETE FROM menu_categories WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0 ? 'deleted' : 'missing';
}

export async function createItem(
  pool: Pool,
  categoryId: number,
  input: {
    name: string;
    description: string;
    isNew: boolean;
    isAvailable: boolean;
    variants: { label: string; priceEgp: number }[];
  },
): Promise<number | null> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows: maxRows } = await client.query<{ max: number | null }>(
      'SELECT max(position) AS max FROM menu_items WHERE category_id = $1',
      [categoryId],
    );
    const position = (maxRows[0]?.max ?? 0) + 1;
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO menu_items (category_id, name, description, position, is_new, is_available)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [categoryId, input.name, input.description, position, input.isNew, input.isAvailable],
    );
    const itemId = rows[0]?.id;
    if (!itemId) throw new Error('menu item was not created');
    for (const [index, variant] of input.variants.entries()) {
      await client.query(
        `INSERT INTO menu_item_variants (menu_item_id, label, price_egp, position)
         VALUES ($1, $2, $3, $4)`,
        [itemId, variant.label, variant.priceEgp, index + 1],
      );
    }
    await client.query('COMMIT');
    return itemId;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function updateItem(
  pool: Pool,
  id: number,
  input: { name?: string; description?: string; isNew?: boolean; isAvailable?: boolean; position?: number },
): Promise<boolean> {
  const fields: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) {
    params.push(input.name);
    fields.push(`name = $${params.length}`);
  }
  if (input.description !== undefined) {
    params.push(input.description);
    fields.push(`description = $${params.length}`);
  }
  if (input.isNew !== undefined) {
    params.push(input.isNew);
    fields.push(`is_new = $${params.length}`);
  }
  if (input.isAvailable !== undefined) {
    params.push(input.isAvailable);
    fields.push(`is_available = $${params.length}`);
  }
  if (input.position !== undefined) {
    params.push(input.position);
    fields.push(`position = $${params.length}`);
  }
  if (fields.length === 0) return false;
  params.push(id);
  const { rowCount } = await pool.query(
    `UPDATE menu_items SET ${fields.join(', ')} WHERE id = $${params.length}`,
    params,
  );
  return (rowCount ?? 0) > 0;
}

/**
 * Deleting a dish an order already points at would break that order's history,
 * so it is hidden from customers instead and the caller is told. A dish nobody
 * ordered yet is deleted outright, variants included.
 */
export async function deleteItem(pool: Pool, id: number): Promise<'deleted' | 'hidden' | 'missing'> {
  const { rows } = await pool.query<{ count: number }>(
    'SELECT count(*)::int AS count FROM order_items WHERE menu_item_id = $1',
    [id],
  );
  if ((rows[0]?.count ?? 0) > 0) {
    const updated = await updateItem(pool, id, { isAvailable: false });
    return updated ? 'hidden' : 'missing';
  }
  const { rowCount } = await pool.query('DELETE FROM menu_items WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0 ? 'deleted' : 'missing';
}

export async function createVariant(
  pool: Pool,
  itemId: number,
  input: { label: string; priceEgp: number },
): Promise<number | null> {
  const position = await nextPosition(pool, 'menu_item_variants', 'menu_item_id = $1', [itemId]);
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO menu_item_variants (menu_item_id, label, price_egp, position)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [itemId, input.label, input.priceEgp, position],
  );
  return rows[0]?.id ?? null;
}

export async function updateVariant(
  pool: Pool,
  id: number,
  input: { label?: string; priceEgp?: number; position?: number },
): Promise<boolean> {
  const fields: string[] = [];
  const params: unknown[] = [];
  if (input.label !== undefined) {
    params.push(input.label);
    fields.push(`label = $${params.length}`);
  }
  if (input.priceEgp !== undefined) {
    params.push(input.priceEgp);
    fields.push(`price_egp = $${params.length}`);
  }
  if (input.position !== undefined) {
    params.push(input.position);
    fields.push(`position = $${params.length}`);
  }
  if (fields.length === 0) return false;
  params.push(id);
  const { rowCount } = await pool.query(
    `UPDATE menu_item_variants SET ${fields.join(', ')} WHERE id = $${params.length}`,
    params,
  );
  return (rowCount ?? 0) > 0;
}

/** A size an order already used stays: the price can change, the row cannot go. */
export async function deleteVariant(pool: Pool, id: number): Promise<'deleted' | 'in-use' | 'missing'> {
  const { rows } = await pool.query<{ count: number }>(
    'SELECT count(*)::int AS count FROM order_items WHERE menu_item_variant_id = $1',
    [id],
  );
  if ((rows[0]?.count ?? 0) > 0) return 'in-use';
  const { rowCount } = await pool.query('DELETE FROM menu_item_variants WHERE id = $1', [id]);
  return (rowCount ?? 0) > 0 ? 'deleted' : 'missing';
}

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
