"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { inr } from "@/lib/utils";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "@/lib/constants";

export default function CartPage() {
  const { items, setQty, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <Link href="/products" className="btn btn-primary mt-6">Browse crafts</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <h1 className="text-3xl font-bold">Your cart</h1>
        {items.map((i) => (
          <div key={i.productId} className="card flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-light/40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {i.image ? <img src={i.image} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-2xl">🧶</div>}
            </div>
            <div className="flex-1">
              <Link href={`/products/${i.slug}`} className="font-semibold hover:text-brand-dark">{i.title}</Link>
              <p className="text-sm text-ink/60">{inr(i.price)}</p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex items-center rounded-full border border-ink/15">
                  <button className="px-3 py-1" onClick={() => setQty(i.productId, i.qty - 1)}>−</button>
                  <span className="w-6 text-center text-sm">{i.qty}</span>
                  <button className="px-3 py-1" onClick={() => setQty(i.productId, i.qty + 1)}>+</button>
                </div>
                <button className="text-xs text-red-500 underline" onClick={() => remove(i.productId)}>Remove</button>
              </div>
            </div>
            <p className="font-bold">{inr(i.price * i.qty)}</p>
          </div>
        ))}
      </div>
      <aside className="card h-fit space-y-3">
        <h2 className="text-xl font-bold">Summary</h2>
        <p className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(subtotal)}</span></p>
        <p className="flex justify-between text-sm"><span>Shipping</span><span>{shipping ? inr(shipping) : "Free"}</span></p>
        {shipping > 0 && <p className="text-xs text-ink/60">Free shipping above {inr(FREE_SHIPPING_ABOVE)}</p>}
        <p className="flex justify-between border-t border-ink/10 pt-3 text-lg font-bold"><span>Total</span><span>{inr(subtotal + shipping)}</span></p>
        <Link href="/checkout" className="btn btn-primary w-full">Checkout</Link>
      </aside>
    </div>
  );
}
