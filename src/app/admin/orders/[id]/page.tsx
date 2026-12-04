import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { fmtDate, serialize } from "@/lib/utils";
import Order from "@/models/Order";
import User from "@/models/User";
import OrderProgress from "@/components/OrderProgress";
import OrderSummary from "@/components/OrderSummary";
import OrderStatusForm from "@/components/OrderStatusForm";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const doc = await Order.findById(id).lean().catch(() => null);
  if (!doc) notFound();
  const order: any = serialize(doc);
  const user: any = await User.findById(order.user).lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Order {order.orderNumber}</h1>
        <p className="text-sm text-ink/60">Placed {fmtDate(order.createdAt)} by {user?.name} ({user?.email})</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section className="card"><h2 className="mb-3 text-lg font-bold">Update status & shipment</h2><OrderStatusForm order={order} /></section>
          <section className="card"><OrderSummary order={order} /></section>
        </div>
        <section className="card"><OrderProgress order={order} /></section>
      </div>
    </div>
  );
}
