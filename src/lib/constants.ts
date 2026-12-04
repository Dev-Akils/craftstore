export const ORDER_STATUSES = [
  "placed", "confirmed", "in_production", "packed",
  "shipped", "out_for_delivery", "delivered", "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  in_production: "Being handcrafted",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PROGRESS_STEPS: OrderStatus[] = [
  "placed", "confirmed", "in_production", "packed", "shipped", "out_for_delivery", "delivered",
];

export const CATEGORIES = [
  "Crochet", "Macrame", "Resin Art", "Embroidery", "Pottery",
  "Paper Craft", "Candles", "Jewellery", "Other",
];

export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_FEE = 60;
