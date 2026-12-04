import Link from "next/link";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import { CATEGORIES } from "@/lib/constants";
import Product from "@/models/Product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const filter: any = { isActive: true };
  if (category) filter.category = category;
  if (q) filter.title = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  await connectDB();
  const products = serialize(await Product.find(filter).sort({ createdAt: -1 }).lean());

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Shop</h1>
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search crafts…" className="input max-w-sm" />
        {category && <input type="hidden" name="category" value={category} />}
        <button className="btn btn-primary">Search</button>
      </form>
      <div className="mb-8 flex flex-wrap gap-2">
        <Link href="/products" className={`btn !py-1.5 ${!category ? "btn-primary" : "btn-outline"}`}>All</Link>
        {CATEGORIES.map((c) => (
          <Link key={c} href={`/products?category=${encodeURIComponent(c)}`} className={`btn !py-1.5 ${category === c ? "btn-primary" : "btn-outline"}`}>{c}</Link>
        ))}
      </div>
      {products.length === 0 ? (
        <p className="text-ink/60">Nothing found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p: any) => <ProductCard key={p._id} p={p} />)}
        </div>
      )}
    </div>
  );
}
