import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { inr, serialize } from "@/lib/utils";
import Product from "@/models/Product";
import AddToCart from "@/components/AddToCart";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectDB();
  const doc = await Product.findOne({ slug, isActive: true }).lean();
  if (!doc) notFound();
  const p: any = serialize(doc);

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-3">
        <div className="aspect-square overflow-hidden rounded-3xl bg-brand-light/40">
          {p.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.images[0]} alt={p.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-7xl">🧶</div>
          )}
        </div>
        {p.images?.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {p.images.slice(1).map((src: string) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="h-20 w-20 rounded-xl object-cover" />
            ))}
          </div>
        )}
      </div>
      <div>
        <p className="text-sm uppercase tracking-wide text-ink/50">{p.category}</p>
        <h1 className="mt-1 text-4xl font-bold">{p.title}</h1>
        <p className="mt-3 text-2xl font-bold text-brand-dark">{inr(p.price)}</p>
        <p className="mt-4 whitespace-pre-line text-ink/80">{p.description}</p>
        <p className="mt-4 text-sm text-ink/60">
          {p.isMadeToOrder ? "Made to order · ships in about 5-7 days" : p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left` : "In stock") : "Currently sold out"}
        </p>
        <AddToCart product={p} />
      </div>
    </div>
  );
}
