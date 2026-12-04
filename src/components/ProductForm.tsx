"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";

export default function ProductForm({ product }: { product?: any }) {
  const router = useRouter();
  const [f, setF] = useState({
    title: product?.title ?? "",
    description: product?.description ?? "",
    price: product?.price ?? "",
    stock: product?.stock ?? 0,
    category: product?.category ?? CATEGORIES[0],
    images: (product?.images ?? []) as string[],
    isMadeToOrder: product?.isMadeToOrder ?? false,
    isActive: product?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  async function upload(files: FileList | null) {
    if (!files || !cloud || !preset) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("upload_preset", preset);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: fd });
        const data = await res.json();
        if (data.secure_url) urls.push(data.secure_url);
      }
      setF((s) => ({ ...s, images: [...s.images, ...urls] }));
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch(product ? `/api/products/${product._id}` : "/api/products", {
      method: product ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setError(data.error);
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-4">
      <div><label className="label">Title</label><input required className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
      <div><label className="label">Description</label><textarea rows={4} className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label">Price (₹)</label><input required type="number" min={1} className="input" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
        <div><label className="label">Stock</label><input type="number" min={0} className="input" value={f.stock} onChange={(e) => setF({ ...f, stock: Number(e.target.value) })} /></div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Images</label>
        {cloud && preset ? (
          <input type="file" accept="image/*" multiple onChange={(e) => upload(e.target.files)} className="text-sm" />
        ) : (
          <p className="mb-2 text-xs text-ink/50">Cloudinary isn&apos;t configured, so paste image URLs (one per line).</p>
        )}
        {uploading && <p className="text-xs text-ink/60">Uploading…</p>}
        <textarea
          rows={3}
          className="input mt-2"
          placeholder="https://…"
          value={f.images.join("\n")}
          onChange={(e) => setF({ ...f, images: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })}
        />
        <div className="mt-2 flex gap-2">
          {f.images.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" className="h-16 w-16 rounded-lg object-cover" />
          ))}
        </div>
      </div>

      <div className="flex gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.isMadeToOrder} onChange={(e) => setF({ ...f, isMadeToOrder: e.target.checked })} /> Made to order (ignores stock)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Visible in shop</label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : product ? "Save changes" : "Create product"}</button>
    </form>
  );
}
