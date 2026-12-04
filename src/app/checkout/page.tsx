"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCart } from "@/lib/cart-store";
import { inr } from "@/lib/utils";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "@/lib/constants";

declare global { interface Window { Razorpay: any } }

const empty = { name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "" };

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [address, setAddress] = useState(empty);
  const [method, setMethod] = useState<"razorpay" | "cod">("razorpay");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setAddress((a) => ({ ...a, [k]: e.target.value }));

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          shippingAddress: address,
          method,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order");

      if (method === "cod") {
        clear();
        return router.push(`/account/orders/${data.orderNumber}`);
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.key,
        amount: data.razorpay.amount,
        currency: "INR",
        name: "Craft Store",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: { name: address.name, contact: address.phone },
        theme: { color: "#FF8FB7" },
        handler: async (r: any) => {
          const v = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderId, ...r }),
          });
          if (v.ok) {
            clear();
            router.push(`/account/orders/${data.orderNumber}`);
          } else {
            setError("Payment could not be verified. If money was deducted, contact us with your order number " + data.orderNumber);
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      rzp.open();
      return;
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (items.length === 0) return <p className="py-16 text-center">Your cart is empty.</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <form onSubmit={placeOrder} className="card space-y-4 lg:col-span-2">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label><input required className="input" value={address.name} onChange={set("name")} /></div>
          <div><label className="label">Phone</label><input required inputMode="numeric" maxLength={10} className="input" value={address.phone} onChange={set("phone")} /></div>
          <div className="sm:col-span-2"><label className="label">Address line 1</label><input required className="input" value={address.line1} onChange={set("line1")} /></div>
          <div className="sm:col-span-2"><label className="label">Address line 2 (optional)</label><input className="input" value={address.line2} onChange={set("line2")} /></div>
          <div><label className="label">City</label><input required className="input" value={address.city} onChange={set("city")} /></div>
          <div><label className="label">State</label><input required className="input" value={address.state} onChange={set("state")} /></div>
          <div><label className="label">Pincode</label><input required inputMode="numeric" maxLength={6} className="input" value={address.pincode} onChange={set("pincode")} /></div>
        </div>

        <div>
          <p className="label">Payment</p>
          <div className="flex flex-wrap gap-3">
            {[["razorpay", "Pay online (UPI / Card)"], ["cod", "Cash on Delivery"]].map(([v, l]) => (
              <label key={v} className={`cursor-pointer rounded-xl border px-4 py-2 text-sm ${method === v ? "border-brand-dark bg-brand-light/50" : "border-ink/15"}`}>
                <input type="radio" className="mr-2" checked={method === v} onChange={() => setMethod(v as any)} />{l}
              </label>
            ))}
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Please wait…" : method === "cod" ? "Place order" : `Pay ${inr(subtotal + shipping)}`}
        </button>
      </form>

      <aside className="card h-fit space-y-2">
        <h2 className="text-xl font-bold">Your order</h2>
        {items.map((i) => (
          <p key={i.productId} className="flex justify-between text-sm"><span>{i.title} × {i.qty}</span><span>{inr(i.price * i.qty)}</span></p>
        ))}
        <p className="flex justify-between border-t border-ink/10 pt-2 text-sm"><span>Shipping</span><span>{shipping ? inr(shipping) : "Free"}</span></p>
        <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{inr(subtotal + shipping)}</span></p>
      </aside>
    </div>
  );
}
