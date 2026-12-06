import type { Pool, PoolClient } from 'pg';
import { HttpError } from '../middleware/errors.js';

export type NewOrderInput = {
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  items: { variantId: number; quantity: number }[];
};

export type OrderLine = {
  variantId: number;
  menuItemId: number;
  name: string;
  variantLabel: string;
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

type VariantRow = {
  variant_id: number;
  label: string;
  price_egp: string;
  item_id: number;
  name: string;
  is_available: boolean;
};

/**
 * Creates an order and its lines in one transaction.
 * Prices always come from the database, never from the request body.
 */
export async function createOrder(pool: Pool, input: NewOrderInput): Promise<Order> {
  const client: PoolClient = await pool.connect();

  try {
    await client.query('BEGIN');

    const ids = input.items.map((item) => item.variantId);
    const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
    const { rows: variantRows } = await client.query<VariantRow>(
      `SELECT v.id AS variant_id, v.label, v.price_egp, i.id AS item_id, i.name, i.is_available
         FROM menu_item_variants v
         JOIN menu_items i ON i.id = v.menu_item_id
        WHERE v.id IN (${placeholders})`,
      ids,
    );
    const variantById = new Map(variantRows.map((row) => [row.variant_id, row]));

    const lines: OrderLine[] = input.items.map((item) => {
      const variant = variantById.get(item.variantId);
      if (!variant) {
        throw new HttpError(400, `Menu item ${item.variantId} does not exist`, 'unknown_menu_item');
      }
      if (!variant.is_available) {
        throw new HttpError(400, `Menu item ${item.variantId} is not available`, 'menu_item_unavailable');
      }
      const unitPriceEgp = Number(variant.price_egp);
      return {
        variantId: variant.variant_id,
        menuItemId: variant.item_id,
        name: variant.name,
        variantLabel: variant.label,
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
        `INSERT INTO order_items (order_id, menu_item_id, menu_item_variant_id, variant_label, quantity, unit_price_egp)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, line.menuItemId, line.variantId, line.variantLabel, line.quantity, line.unitPriceEgp],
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
