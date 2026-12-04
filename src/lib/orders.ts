import Product from "@/models/Product";

/** dir = 1 deducts stock, dir = -1 restores it. Made-to-order products are skipped. */
export async function adjustStock(order: any, dir: 1 | -1) {
  const products = await Product.find({ _id: { $in: order.items.map((i: any) => i.product) } }).select("isMadeToOrder");
  const tracked = new Set(products.filter((p: any) => !p.isMadeToOrder).map((p: any) => String(p._id)));
  const ops = order.items
    .filter((i: any) => tracked.has(String(i.product)))
    .map((i: any) => ({ updateOne: { filter: { _id: i.product }, update: { $inc: { stock: -dir * i.qty } } } }));
  if (ops.length) await Product.bulkWrite(ops);
  order.stockDeducted = dir === 1;
}

export function newOrderNumber() {
  return `CRF-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
}
