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

/** What the staff screen reads: an order plus the customer details it must show. */
export type StaffOrder = Order & {
  customerName: string;
  phone: string;
  address: string;
  notes: string | null;
  flagReason: string | null;
};

export type SessionUser = {
  id: number;
  /** A customer's name, as they gave it when signing up; null for staff accounts. */
  name: string | null;
  /** Staff sign in with an email, customers with a phone number. */
  email: string | null;
  phone: string | null;
  role: string;
};
