import Link from "next/link";
import { connectDB } from "@/lib/db";
import { fmtDate, inr, serialize } from "@/lib/utils";
import { ORDER_STATUSES, STATUS_LABEL, OrderStatus } from "@/lib/constants";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const filter: any = {};
  if (status) filter.status = status;
  if (q) filter.orderNumber = { $regex: q.trim(), $options: "i" };

  await connectDB();
  const orders: any[] = serialize(await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean());

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Orders</h1>
      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Order number…" className="input max-w-xs" />
        <select name="status" defaultValue={status ?? ""} className="input max-w-[200px]">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <button className="btn btn-primary">Filter</button>
      </form>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-light/50 text-xs uppercase tracking-wide">
            <tr><th className="p-3">Order</th><th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="p-3"><Link href={`/admin/orders/${o._id}`} className="font-semibold text-brand-dark underline">{o.orderNumber}</Link></td>
                <td className="p-3">{fmtDate(o.createdAt)}</td>
                <td className="p-3">{o.shippingAddress.name}</td>
                <td className="p-3">{inr(o.total)}</td>
                <td className="p-3">{o.payment.method === "cod" ? "COD" : "Online"} · {o.payment.status}</td>
                <td className="p-3"><span className="badge">{STATUS_LABEL[o.status as OrderStatus]}</span></td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td className="p-6 text-center text-ink/60" colSpan={6}>No orders found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
