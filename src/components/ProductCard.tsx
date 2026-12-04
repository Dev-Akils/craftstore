import Link from "next/link";
import { inr } from "@/lib/utils";

export default function ProductCard({ p }: { p: any }) {
  const soldOut = !p.isMadeToOrder && p.stock <= 0;
  return (
    <Link href={`/products/${p.slug}`} className="group card !p-0 overflow-hidden">
      <div className="aspect-square overflow-hidden bg-brand-light/40">
        {p.images?.[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">🧶</div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-ink/50">{p.category}</p>
        <h3 className="mt-1 line-clamp-1 text-lg font-semibold">{p.title}</h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-bold text-brand-dark">{inr(p.price)}</span>
          {soldOut ? <span className="badge !bg-ink/10">Sold out</span> : p.isMadeToOrder && <span className="badge">Made to order</span>}
        </div>
      </div>
    </Link>
  );
}
