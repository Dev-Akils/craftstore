import Link from "next/link";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { fmtDate, inr, serialize } from "@/lib/utils";
import { STATUS_LABEL, OrderStatus } from "@/lib/constants";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function Account() {
  const session = await auth();
  await connectDB();
  const orders: any[] = serialize(await Order.find({ user: session!.user.id }).sort({ createdAt: -1 }).lean());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Hello, {session!.user.name}</h1>
        <p className="text-ink/60">{session!.user.email}</p>
      </div>
      <h2 className="text-xl font-bold">My orders</h2>
      {orders.length === 0 ? (
        <p className="text-ink/60">You haven&apos;t ordered anything yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o._id} href={`/account/orders/${o.orderNumber}`} className="card flex flex-wrap items-center justify-between gap-3 hover:ring-brand">
              <div>
                <p className="font-semibold">{o.orderNumber}</p>
                <p className="text-sm text-ink/60">{fmtDate(o.createdAt)} · {o.items.length} item(s)</p>
              </div>
              <span className="badge">{STATUS_LABEL[o.status as OrderStatus]}</span>
              <p className="font-bold">{inr(o.total)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
