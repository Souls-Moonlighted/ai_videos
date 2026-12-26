import type { TableRowSpec } from "./components/DataTable";

export interface BookRecord {
  readonly id: string;
  readonly title: string;
  readonly price: number;
  readonly priceLabel: string;
}

export interface CustomerRecord {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly city: string;
}

export interface OrderRecord {
  readonly order_id: string;
  readonly customer_id: string;
  readonly date: string;
  readonly total: number;
  readonly totalLabel: string;
}

export interface OrderItemRecord {
  readonly order_id: string;
  readonly book_id: string;
  readonly qty: number;
  readonly lineTotal: number;
  readonly lineTotalLabel: string;
}

export const HIGH_VALUE_ORDER_THRESHOLD = 50;

export function formatUsd(amount: number): string {
  return `$${amount}`;
}

export const BOOKS: readonly BookRecord[] = [
  { id: "B1", title: "Dune", price: 20, priceLabel: "$20" },
  { id: "B2", title: "1984", price: 18, priceLabel: "$18" },
  { id: "B3", title: "Foundation", price: 22, priceLabel: "$22" },
];

export const CUSTOMERS: readonly CustomerRecord[] = [
  { id: "101", name: "Alice", email: "alice@mail.com", city: "Hanoi" },
  { id: "102", name: "Bob", email: "bob@mail.com", city: "Saigon" },
  // Zero orders — intentionally retained by LEFT JOIN with NULL order columns
  { id: "103", name: "Carol", email: "carol@mail.com", city: "Danang" },
];

export const ORDER_ITEMS: readonly OrderItemRecord[] = [
  // Order 5001 (Alice): 1× Dune ($20) + 2× 1984 ($36) = $56 (> $50)
  { order_id: "5001", book_id: "B1", qty: 1, lineTotal: 20, lineTotalLabel: "$20" },
  { order_id: "5001", book_id: "B2", qty: 2, lineTotal: 36, lineTotalLabel: "$36" },
  // Order 5002 (Bob): 1× Foundation ($22) = $22 (<= $50)
  { order_id: "5002", book_id: "B3", qty: 1, lineTotal: 22, lineTotalLabel: "$22" },
  // Order 5003 (Alice): 1× Dune ($20) + 1× Foundation ($22) = $42 (<= $50)
  { order_id: "5003", book_id: "B1", qty: 1, lineTotal: 20, lineTotalLabel: "$20" },
  { order_id: "5003", book_id: "B3", qty: 1, lineTotal: 22, lineTotalLabel: "$22" },
  // Order 5004 (Bob): 3× Foundation ($66) = $66 (> $50)
  { order_id: "5004", book_id: "B3", qty: 3, lineTotal: 66, lineTotalLabel: "$66" },
];

export const ORDERS: readonly OrderRecord[] = [
  { order_id: "5001", customer_id: "101", date: "Mar 01", total: 56, totalLabel: "$56" },
  { order_id: "5002", customer_id: "102", date: "Mar 04", total: 22, totalLabel: "$22" },
  { order_id: "5003", customer_id: "101", date: "Mar 06", total: 42, totalLabel: "$42" },
  { order_id: "5004", customer_id: "102", date: "Mar 08", total: 66, totalLabel: "$66" },
];

/** Rejected orphan insert used in Scene02 FK integrity demo (no collision with order 5004). */
export const REJECTED_ORPHAN_ORDER: OrderRecord = {
  order_id: "5099",
  customer_id: "999",
  date: "Mar 09",
  total: 25,
  totalLabel: "$25",
};

export const BOOK_BY_ID: Readonly<Record<string, BookRecord>> = Object.fromEntries(
  BOOKS.map((b) => [b.id, b]),
);

export const CUSTOMER_BY_ID: Readonly<Record<string, CustomerRecord>> = Object.fromEntries(
  CUSTOMERS.map((c) => [c.id, c]),
);

export const ORDER_BY_ID: Readonly<Record<string, OrderRecord>> = Object.fromEntries(
  ORDERS.map((o) => [o.order_id, o]),
);

export function getOrderItems(orderId: string): readonly OrderItemRecord[] {
  return ORDER_ITEMS.filter((item) => item.order_id === orderId);
}

export function getOrdersForCustomer(customerId: string): readonly OrderRecord[] {
  return ORDERS.filter((o) => o.customer_id === customerId);
}

export function computeOrderTotal(orderId: string): number {
  return getOrderItems(orderId).reduce((sum, item) => {
    const book = BOOK_BY_ID[item.book_id];
    return sum + (book ? book.price * item.qty : item.lineTotal);
  }, 0);
}

export const BOOK_ROWS: readonly TableRowSpec[] = BOOKS.map((b) => ({
  id: b.id,
  cells: {
    book_id: b.id,
    title: b.title,
    price: b.priceLabel,
  },
}));

export const CUSTOMER_ROWS: readonly TableRowSpec[] = CUSTOMERS.map((c) => ({
  id: c.id,
  cells: {
    id: c.id,
    name: c.name,
    email: c.email,
    city: c.city,
  },
}));

export const ORDER_ROWS: readonly TableRowSpec[] = ORDERS.map((o) => ({
  id: o.order_id,
  cells: {
    order_id: o.order_id,
    customer_id: o.customer_id,
    date: o.date,
    total: o.totalLabel,
  },
}));

export const ORDER_ITEM_ROWS: readonly TableRowSpec[] = ORDER_ITEMS.map((item) => ({
  id: `${item.order_id}-${item.book_id}`,
  cells: {
    order_id: item.order_id,
    book_id: item.book_id,
    qty: String(item.qty),
  },
}));
