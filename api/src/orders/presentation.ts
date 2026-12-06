import type { Order } from '../repositories/orderRepository.js';

/**
 * What a customer is allowed to see of their own order: their own running number,
 * never the sequential id the restaurant counts by. A guest order has no number.
 */
export function publicOrder(order: Order) {
  return {
    number: order.number,
    status: order.status,
    confirmedAt: order.confirmedAt,
    totalEgp: order.totalEgp,
    createdAt: order.createdAt,
    items: order.items,
  };
}
