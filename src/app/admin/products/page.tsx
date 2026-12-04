import Link from "next/link";
import { connectDB } from "@/lib/db";
import { inr, serialize } from "@/lib/utils";
import Product from "@/models/Product";
import DeleteProductButton from "@/components/DeleteProductButton";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  await connectDB();
  const products: any[] = serialize(await Product.find().sort({ createdAt: -1 }).lean());

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Products</h1>
        <Link href="/admin/products/new" className="btn btn-primary">+ Add product</Link>
      </div>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-light/50 text-xs uppercase tracking-wide">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="p-3 font-semibold">{p.title}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">{inr(p.price)}</td>
                <td className="p-3">{p.isMadeToOrder ? "Made to order" : p.stock}</td>
                <td className="p-3">{p.isActive ? "Live" : "Hidden"}</td>
                <td className="flex gap-4 p-3">
                  <Link href={`/admin/products/${p._id}`} className="text-brand-dark underline">Edit</Link>
                  <DeleteProductButton id={p._id} />
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td className="p-6 text-center text-ink/60" colSpan={6}>No products yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
