"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/constants";

export default function OrderStatusForm({ order }: { order: any }) {
  const router = useRouter();
  const [f, setF] = useState({
    status: order.status,
    carrier: order.shipment?.carrier ?? "",
    trackingNumber: order.shipment?.trackingNumber ?? "",
    trackingUrl: order.shipment?.trackingUrl ?? "",
    note: "",
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch(`/api/orders/${order._id}/shipment`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setMsg({ ok: false, text: data.error });
    setMsg({ ok: true, text: "Updated and customer notified" });
    setF((s) => ({ ...s, note: "" }));
    router.refresh();
  }

  const showShip = ["shipped", "out_for_delivery", "delivered"].includes(f.status);

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">Status</label>
        <select className="input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      {showShip && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Carrier</label><input className="input" placeholder="Delhivery, DTDC, India Post…" value={f.carrier} onChange={(e) => setF({ ...f, carrier: e.target.value })} /></div>
          <div><label className="label">Tracking number</label><input className="input" value={f.trackingNumber} onChange={(e) => setF({ ...f, trackingNumber: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label">Tracking link (optional)</label><input className="input" value={f.trackingUrl} onChange={(e) => setF({ ...f, trackingUrl: e.target.value })} /></div>
        </div>
      )}
      <div><label className="label">Note to customer (optional)</label><input className="input" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
      {msg && <p className={`text-sm ${msg.ok ? "text-green-600" : "text-red-600"}`}>{msg.text}</p>}
      <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Update order"}</button>
    </form>
  );
}
