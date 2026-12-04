import Link from "next/link";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import Product from "@/models/Product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  await connectDB();
  const products = serialize(await Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(8).lean());

  return (
    <div className="space-y-14">
      <section className="rounded-3xl bg-brand-light/60 px-6 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-dark">Handmade with love</p>
        <h1 className="mx-auto mt-3 max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          One of a kind pieces, crafted by hand just for you
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-ink/70">
          Crochet, macrame, resin art, candles and more. Every order is made with care and shipped to your door.
        </p>
        <Link href="/products" className="btn btn-primary mt-8">Shop the collection</Link>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Shop by craft</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/products?category=${encodeURIComponent(c)}`} className="btn btn-outline !py-1.5">{c}</Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">New arrivals</h2>
        {products.length === 0 ? (
          <p className="text-ink/60">No products yet. Run <code>npm run seed</code> or add some from the admin panel.</p>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {products.map((p: any) => <ProductCard key={p._id} p={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
