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

/** The menu as the admin sees it: hidden dishes and dishes with no price included. */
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

export type OrderLine = {
  variantId: number;
  menuItemId: number;
  name: string;
  variantLabel: string;
  quantity: number;
  unitPriceEgp: number;
  lineTotalEgp: number;
};

/** An order as its customer sees it: their own number, never the restaurant's id. */
export type Order = {
  number: number | null;
  status: string;
  /** When the kitchen confirmed it; the delivery countdown runs from here. */
  confirmedAt: string | null;
  totalEgp: number;
  createdAt: string;
  items: OrderLine[];
};

/** What the staff screen reads: the internal id, the customer's number, and their details. */
export type StaffOrder = Order & {
  id: number;
  userId: number | null;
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
