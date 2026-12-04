import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import Order from "@/models/Order";
import OrderProgress from "@/components/OrderProgress";
import OrderSummary from "@/components/OrderSummary";
import CancelOrderButton from "@/components/CancelOrderButton";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const session = await auth();
  await connectDB();
  const doc = await Order.findOne({ orderNumber, user: session!.user.id }).lean();
  if (!doc) notFound();
  const order: any = serialize(doc);
  const canCancel = ["placed", "confirmed"].includes(order.status);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Order {order.orderNumber}</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card"><OrderProgress order={order} /></div>
        <div className="card space-y-5">
          <OrderSummary order={order} />
          {canCancel && <CancelOrderButton orderId={order._id} />}
        </div>
      </div>
    </div>
  );
}
