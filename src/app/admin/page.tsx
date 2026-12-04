import Link from "next/link";
import { connectDB } from "@/lib/db";
import { fmtDate, inr, serialize } from "@/lib/utils";
import { STATUS_LABEL, OrderStatus } from "@/lib/constants";
import Order from "@/models/Order";
import User from "@/models/User";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  await connectDB();
  const [orders, users, products, revenue, toShip, lowStock, recent] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: "cancelled" }, "payment.status": "paid" } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.countDocuments({ status: { $in: ["placed", "confirmed", "in_production", "packed"] } }),
    Product.find({ isMadeToOrder: false, stock: { $lte: 3 }, isActive: true }).limit(5).lean(),
    Order.find().sort({ createdAt: -1 }).limit(6).lean(),
  ]);

  const stats = [
    ["Revenue (paid)", inr(revenue[0]?.total ?? 0)],
    ["Total orders", orders],
    ["Orders to process", toShip],
    ["Customers", users],
    ["Products", products],
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map(([l, v]) => (
          <div key={l as string} className="card !p-4">
            <p className="text-xs uppercase tracking-wide text-ink/50">{l}</p>
            <p className="mt-1 text-2xl font-bold text-brand-dark">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-lg font-bold">Recent orders</h2>
          <ul className="divide-y divide-ink/10 text-sm">
            {serialize(recent).map((o: any) => (
              <li key={o._id} className="flex items-center justify-between py-2">
                <Link href={`/admin/orders/${o._id}`} className="font-semibold hover:text-brand-dark">{o.orderNumber}</Link>
                <span className="text-ink/60">{fmtDate(o.createdAt)}</span>
                <span className="badge">{STATUS_LABEL[o.status as OrderStatus]}</span>
              </li>
            ))}
            {recent.length === 0 && <li className="py-2 text-ink/60">No orders yet.</li>}
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-3 text-lg font-bold">Low stock</h2>
          <ul className="divide-y divide-ink/10 text-sm">
            {serialize(lowStock).map((p: any) => (
              <li key={p._id} className="flex justify-between py-2">
                <Link href={`/admin/products/${p._id}`} className="hover:text-brand-dark">{p.title}</Link>
                <span className="font-semibold text-red-500">{p.stock} left</span>
              </li>
            ))}
            {lowStock.length === 0 && <li className="py-2 text-ink/60">All good.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
