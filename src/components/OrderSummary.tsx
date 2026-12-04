import { inr } from "@/lib/utils";

export default function OrderSummary({ order }: { order: any }) {
  const a = order.shippingAddress;
  return (
    <div className="space-y-4">
      <ul className="divide-y divide-ink/10">
        {order.items.map((i: any, idx: number) => (
          <li key={idx} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span>{i.title} × {i.qty}</span>
            <span>{inr(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-1 text-sm">
        <p className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></p>
        <p className="flex justify-between"><span>Shipping</span><span>{order.shippingFee ? inr(order.shippingFee) : "Free"}</span></p>
        <p className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold"><span>Total</span><span>{inr(order.total)}</span></p>
        <p className="text-ink/60">Payment: {order.payment.method === "cod" ? "Cash on Delivery" : "Online"} · {order.payment.status}</p>
      </div>
      <div className="text-sm text-ink/70">
        <p className="font-semibold text-ink">Ship to</p>
        <p>{a.name} · {a.phone}</p>
        <p>{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
        <p>{a.city}, {a.state} - {a.pincode}</p>
      </div>
    </div>
  );
}
