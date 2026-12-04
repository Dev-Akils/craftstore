"use client";
import { useRouter } from "next/navigation";

export default function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      className="text-red-500 underline"
      onClick={async () => {
        if (!confirm("Delete this product permanently?")) return;
        await fetch(`/api/products/${id}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      Delete
    </button>
  );
}
