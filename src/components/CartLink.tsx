"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";

export default function CartLink() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <Link href="/cart" className="btn btn-primary !py-1.5">
      Cart{mounted && count > 0 ? ` (${count})` : ""}
    </Link>
  );
}
