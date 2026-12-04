"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-store";

export default function AddToCart({ product }: { product: any }) {
  const add = useCart((s) => s.add);
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const maxQty = product.isMadeToOrder ? 10 : product.stock;
  const soldOut = maxQty <= 0;

  const item = {
    productId: product._id, slug: product.slug, title: product.title,
    price: product.price, image: product.images?.[0], maxQty,
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-ink/15 bg-white">
        <button className="px-4 py-2" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={soldOut}>−</button>
        <span className="w-8 text-center text-sm font-semibold">{qty}</span>
        <button className="px-4 py-2" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} disabled={soldOut}>+</button>
      </div>
      <button className="btn btn-primary" disabled={soldOut} onClick={() => { add(item, qty); }}>
        {soldOut ? "Sold out" : "Add to cart"}
      </button>
      <button className="btn btn-outline" disabled={soldOut} onClick={() => { add(item, qty); router.push("/cart"); }}>
        Buy now
      </button>
    </div>
  );
}
