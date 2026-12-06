import type { Pool, PoolClient } from 'pg';
import { HttpError } from '../middleware/errors.js';
import { normalizePhone } from '../orders/abuse.js';

export type NewOrderInput = {
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  items: { variantId: number; quantity: number }[];
  flagReason?: string | null;
  /** The customer account that placed it, or null for a guest order. */
  userId?: number | null;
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
  /** The customer's own running number; null for a guest order. */
  number: number | null;
  status: string;
  /** When the kitchen confirmed it; the delivery countdown runs from here. */
  confirmedAt: string | null;
  totalEgp: number;
  createdAt: string;
  items: OrderLine[];
};

export type StaffOrder = Order & {
  /** The account that placed it, or null for a guest order. */
  userId: number | null;
  customerName: string;
  phone: string;
  address: string;
  notes: string | null;
  flagReason: string | null;
};

type VariantRow = {
  variant_id: number;
  label: string;
  price_egp: string;
  item_id: number;
  name: string;
  is_available: boolean;
};

/** What each status may become. Anything else is refused. */
export const NEXT_STATUSES: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

/**
 * Fills in each order's number in its customer's own list: their first order is 1,
 * their second is 2. It is derived from the order ids, never from a global counter,
 * so it says nothing about how many orders the restaurant has taken. A guest order
 * has no customer and so no number.
 */
async function withCustomerNumbers(pool: Pool, orders: StaffOrder[]): Promise<StaffOrder[]> {
  const ids = [...new Set(orders.map((order) => order.userId).filter((id): id is number => typeof id === 'number'))];
  if (ids.length === 0) return orders;

  const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
  const { rows } = await pool.query<{ id: number; user_id: number }>(
    `SELECT id, user_id FROM orders WHERE user_id IN (${placeholders}) ORDER BY user_id, id`,
    ids,
  );

  const position = new Map<number, number>();
  const seen = new Map<number, number>();
  for (const row of rows) {
    const next = (seen.get(row.user_id) ?? 0) + 1;
    seen.set(row.user_id, next);
    position.set(row.id, next);
  }

  return orders.map((order) => ({ ...order, number: position.get(order.id) ?? null }));
}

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

    const { rows: orderRows } = await client.query<{
      id: number;
      status: string;
      created_at: Date;
    }>(
      `INSERT INTO orders (customer_name, phone, phone_digits, address, notes, total_egp, flag_reason, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, status, created_at`,
      [
        input.customerName,
        input.phone,
        normalizePhone(input.phone),
        input.address,
        input.notes ?? null,
        totalEgp,
        input.flagReason ?? null,
        input.userId ?? null,
      ],
    );
    const order = orderRows[0];

    // The order just inserted counts itself, so this is its place in the customer's
    // list. The lock is what makes that true: two orders landing from the same
    // account at the same moment would otherwise both count themselves as number one.
    let number: number | null = null;
    if (input.userId != null) {
      await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [input.userId]);
      const { rows } = await client.query<{ total: string }>(
        'SELECT count(*) AS total FROM orders WHERE user_id = $1',
        [input.userId],
      );
      number = Number(rows[0].total);
    }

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
      number,
      status: order.status,
      confirmedAt: null,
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

type StaffOrderRow = {
  id: number;
  user_id: number | null;
  status: string;
  confirmed_at: Date | null;
  total_egp: string;
  created_at: Date;
  customer_name: string;
  phone: string;
  address: string;
  notes: string | null;
  flag_reason: string | null;
};

type StaffLineRow = {
  order_id: number;
  menu_item_variant_id: number | null;
  menu_item_id: number;
  variant_label: string;
  quantity: number;
  unit_price_egp: string;
  name: string;
};

async function withLines(pool: Pool, rows: StaffOrderRow[]): Promise<StaffOrder[]> {
  if (rows.length === 0) return [];
  const orders = await withLinesOnly(pool, rows);
  return withCustomerNumbers(pool, orders);
}

async function withLinesOnly(pool: Pool, rows: StaffOrderRow[]): Promise<StaffOrder[]> {

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
  const { rows: lineRows } = await pool.query<StaffLineRow>(
    `SELECT oi.order_id, oi.menu_item_variant_id, oi.menu_item_id, oi.variant_label,
            oi.quantity, oi.unit_price_egp, mi.name
       FROM order_items oi
       JOIN menu_items mi ON mi.id = oi.menu_item_id
      WHERE oi.order_id IN (${placeholders})
      ORDER BY oi.id`,
    ids,
  );

  const byOrder = new Map<number, OrderLine[]>();
  for (const line of lineRows) {
    const lines = byOrder.get(line.order_id) ?? [];
    const unitPriceEgp = Number(line.unit_price_egp);
    lines.push({
      variantId: line.menu_item_variant_id ?? 0,
      menuItemId: line.menu_item_id,
      name: line.name,
      variantLabel: line.variant_label,
      quantity: line.quantity,
      unitPriceEgp,
      lineTotalEgp: unitPriceEgp * line.quantity,
    });
    byOrder.set(line.order_id, lines);
  }

  return rows.map((row) => ({
    id: row.id,
    number: null,
    userId: row.user_id,
    status: row.status,
    confirmedAt: row.confirmed_at ? new Date(row.confirmed_at).toISOString() : null,
    totalEgp: Number(row.total_egp),
    createdAt: new Date(row.created_at).toISOString(),
    customerName: row.customer_name,
    phone: row.phone,
    address: row.address,
    notes: row.notes,
    flagReason: row.flag_reason,
    items: byOrder.get(row.id) ?? [],
  }));
}

const STAFF_ORDER_COLUMNS = `id, user_id, status, confirmed_at, total_egp, created_at, customer_name, phone, address, notes, flag_reason`;

/** Newest first, optionally only one status, with a simple "before this id" cursor. */
export async function listOrders(
  pool: Pool,
  options: { status?: string; limit?: number; beforeId?: number } = {},
): Promise<StaffOrder[]> {
  const limit = Math.min(Math.max(options.limit ?? 30, 1), 100);
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (options.status) {
    values.push(options.status);
    conditions.push(`status = $${values.length}`);
  }
  if (options.beforeId) {
    values.push(options.beforeId);
    conditions.push(`id < $${values.length}`);
  }

  values.push(limit);
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await pool.query<StaffOrderRow>(
    `SELECT ${STAFF_ORDER_COLUMNS} FROM orders ${where} ORDER BY id DESC LIMIT $${values.length}`,
    values,
  );

  return withLines(pool, rows);
}

/**
 * A customer's own orders, newest first. Read by user id, never by phone number:
 * without OTP verification a phone number says nothing about who is asking.
 */
export async function listOrdersForUser(pool: Pool, userId: number, limit = 50): Promise<StaffOrder[]> {
  const bounded = Math.min(Math.max(limit, 1), 100);
  const { rows } = await pool.query<StaffOrderRow>(
    `SELECT ${STAFF_ORDER_COLUMNS} FROM orders WHERE user_id = $1 ORDER BY id DESC LIMIT $2`,
    [userId, bounded],
  );

  return withLines(pool, rows);
}

export async function findOrder(pool: Pool, id: number): Promise<StaffOrder | null> {
  const { rows } = await pool.query<StaffOrderRow>(
    `SELECT ${STAFF_ORDER_COLUMNS} FROM orders WHERE id = $1`,
    [id],
  );

  const [order] = await withLines(pool, rows);
  return order ?? null;
}

/** Moves an order to the next status, refusing anything the enum does not allow. */
export async function updateOrderStatus(pool: Pool, id: number, next: string): Promise<StaffOrder> {
  const { rows } = await pool.query<{ status: string }>('SELECT status FROM orders WHERE id = $1', [id]);
  const current = rows[0];
  if (!current) throw new HttpError(404, `Order ${id} does not exist`, 'unknown_order');

  const allowed = NEXT_STATUSES[current.status] ?? [];
  if (!allowed.includes(next)) {
    throw new HttpError(409, `Order ${id} cannot go from ${current.status} to ${next}`, 'invalid_transition');
  }

  // The read above and the write below are one step only if the write says which
  // status it is moving from. Two people tapping at once used to be able to send an
  // order back from delivered to cancelled, because both read "confirmed" first.
  const { rowCount } = await pool.query(
    `UPDATE orders
        SET status = $1,
            confirmed_at = CASE WHEN $1 = 'confirmed' THEN COALESCE(confirmed_at, now()) ELSE confirmed_at END
      WHERE id = $2 AND status = $3`,
    [next, id, current.status],
  );

  if (!rowCount) {
    // Someone else moved it first: say what it is now rather than pretending.
    const again = await pool.query<{ status: string }>('SELECT status FROM orders WHERE id = $1', [id]);
    if (!again.rows[0]) throw new HttpError(404, `Order ${id} does not exist`, 'unknown_order');
    throw new HttpError(409, `Order ${id} is already ${again.rows[0].status}`, 'invalid_transition');
  }

  const order = await findOrder(pool, id);
  if (!order) throw new HttpError(404, `Order ${id} does not exist`, 'unknown_order');
  return order;
}
