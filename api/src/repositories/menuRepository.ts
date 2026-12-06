import type { Pool } from 'pg';

export type MenuItem = {
  id: number;
  name: string;
  description: string;
  priceEgp: number;
  category: string;
  isAvailable: boolean;
};

type MenuItemRow = {
  id: number;
  name: string;
  description: string;
  price_egp: string;
  category: string;
  is_available: boolean;
};

export async function listMenu(pool: Pool): Promise<MenuItem[]> {
  const { rows } = await pool.query<MenuItemRow>(
    `SELECT id, name, description, price_egp, category, is_available
       FROM menu_items
      WHERE is_available = TRUE
      ORDER BY category, name`,
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    priceEgp: Number(row.price_egp),
    category: row.category,
    isAvailable: row.is_available,
  }));
}
