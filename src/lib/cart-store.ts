"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string; slug: string; title: string; price: number;
  image?: string; qty: number; maxQty: number;
};

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item, qty = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.productId === item.productId);
          if (found) {
            return { items: s.items.map((i) => i.productId === item.productId ? { ...i, qty: Math.min(i.qty + qty, i.maxQty) } : i) };
          }
          return { items: [...s.items, { ...item, qty: Math.min(qty, item.maxQty) }] };
        }),
      setQty: (productId, qty) =>
        set((s) => ({ items: s.items.map((i) => i.productId === productId ? { ...i, qty: Math.max(1, Math.min(qty, i.maxQty)) } : i) })),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "craft-cart" }
  )
);
