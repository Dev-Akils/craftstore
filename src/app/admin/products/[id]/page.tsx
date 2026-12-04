import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { serialize } from "@/lib/utils";
import Product from "@/models/Product";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const doc = await Product.findById(id).lean().catch(() => null);
  if (!doc) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Edit product</h1>
      <ProductForm product={serialize(doc)} />
    </div>
  );
}
