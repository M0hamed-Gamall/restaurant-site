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
