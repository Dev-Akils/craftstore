import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import Order from "@/models/Order";
import OrderProgress from "@/components/OrderProgress";

export const dynamic = "force-dynamic";

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ order?: string; phone?: string }> }) {
  const { order: num, phone } = await searchParams;
  let order: any = null;
  let searched = false;

  if (num && phone) {
    searched = true;
    await connectDB();
    // The phone number acts as a simple verification so order numbers alone can't be used to peek at orders.
    order = serialize(await Order.findOne({ orderNumber: num.trim().toUpperCase(), "shippingAddress.phone": phone.trim() }).lean());
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Track your order</h1>
      <form className="card grid gap-4 sm:grid-cols-3 sm:items-end">
        <div><label className="label">Order number</label><input name="order" defaultValue={num} required className="input" placeholder="CRF-XXXX" /></div>
        <div><label className="label">Phone used at checkout</label><input name="phone" defaultValue={phone} required className="input" /></div>
        <button className="btn btn-primary">Track</button>
      </form>
      {searched && !order && <p className="text-red-600">We couldn&apos;t find an order with those details.</p>}
      {order && (
        <div className="card space-y-4">
          <h2 className="text-xl font-bold">Order {order.orderNumber}</h2>
          <OrderProgress order={order} />
        </div>
      )}
    </div>
  );
}
