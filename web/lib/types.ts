export type MenuItem = {
  id: number;
  name: string;
  description: string;
  priceEgp: number;
  category: string;
  isAvailable: boolean;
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
