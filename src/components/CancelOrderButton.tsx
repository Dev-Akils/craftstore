"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    if (!confirm("Cancel this order?")) return;
    setLoading(true);
    const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    router.refresh();
  }

  return (
    <div>
      <button className="btn btn-danger" onClick={cancel} disabled={loading}>{loading ? "Cancelling…" : "Cancel order"}</button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
