import type { Pool, PoolClient } from 'pg';
import { HttpError } from '../middleware/errors.js';

export type NewOrderInput = {
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  items: { menuItemId: number; quantity: number }[];
};

export type OrderLine = {
  menuItemId: number;
  name: string;
  quantity: number;
  unitPriceEgp: number;
  lineTotalEgp: number;
};

export type Order = {
  id: number;
  status: string;
  totalEgp: number;
  createdAt: string;
  items: OrderLine[];
};

type MenuRow = { id: number; name: string; price_egp: string; is_available: boolean };

/**
 * Creates an order and its lines in one transaction.
 * Prices always come from the database, never from the request body.
 */
export async function createOrder(pool: Pool, input: NewOrderInput): Promise<Order> {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    const ids = input.items.map((item) => item.menuItemId);
    const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
    const { rows: menuRows } = await client.query<MenuRow>(
      `SELECT id, name, price_egp, is_available FROM menu_items WHERE id IN (${placeholders})`,
      ids,
    );
    const menuById = new Map(menuRows.map((row) => [row.id, row]));

    const lines: OrderLine[] = input.items.map((item) => {
      const menuItem = menuById.get(item.menuItemId);
      if (!menuItem) {
        throw new HttpError(400, `Menu item ${item.menuItemId} does not exist`, 'unknown_menu_item');
      }
      if (!menuItem.is_available) {
        throw new HttpError(400, `Menu item ${item.menuItemId} is not available`, 'menu_item_unavailable');
      }
      const unitPriceEgp = Number(menuItem.price_egp);
      return {
        menuItemId: menuItem.id,
        name: menuItem.name,
        quantity: item.quantity,
        unitPriceEgp,
        lineTotalEgp: unitPriceEgp * item.quantity,
      };
    });

    const totalEgp = lines.reduce((sum, line) => sum + line.lineTotalEgp, 0);

    const { rows: orderRows } = await client.query<{ id: number; status: string; created_at: Date }>(
      `INSERT INTO orders (customer_name, phone, address, notes, total_egp)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, status, created_at`,
      [input.customerName, input.phone, input.address, input.notes ?? null, totalEgp],
    );
    const order = orderRows[0];

    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price_egp)
         VALUES ($1, $2, $3, $4)`,
        [order.id, line.menuItemId, line.quantity, line.unitPriceEgp],
      );
    }

    await client.query('COMMIT');

    return {
      id: order.id,
      status: order.status,
      totalEgp,
      createdAt: new Date(order.created_at).toISOString(),
      items: lines,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
