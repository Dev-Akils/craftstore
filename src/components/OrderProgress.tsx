import { PROGRESS_STEPS, STATUS_LABEL, OrderStatus } from "@/lib/constants";
import { fmtDateTime, fmtDate } from "@/lib/utils";

export default function OrderProgress({ order }: { order: any }) {
  const status = order.status as OrderStatus;
  const cancelled = status === "cancelled";
  const current = PROGRESS_STEPS.indexOf(status);

  return (
    <div className="space-y-6">
      {cancelled ? (
        <p className="rounded-xl bg-red-50 p-4 font-semibold text-red-600">This order was cancelled.</p>
      ) : (
        <ol className="grid grid-cols-7 gap-1 text-center text-[11px] leading-tight sm:text-xs">
          {PROGRESS_STEPS.map((s, i) => (
            <li key={s}>
              <div className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= current ? "bg-brand text-ink" : "bg-ink/10 text-ink/40"}`}>
                {i < current ? "✓" : i + 1}
              </div>
              <span className={i <= current ? "font-semibold" : "text-ink/40"}>{STATUS_LABEL[s]}</span>
            </li>
          ))}
        </ol>
      )}

      {order.shipment?.trackingNumber && (
        <div className="rounded-xl bg-brand-light/50 p-4 text-sm">
          <p><b>Carrier:</b> {order.shipment.carrier || "-"}</p>
          <p><b>Tracking number:</b> {order.shipment.trackingNumber}</p>
          {order.shipment.shippedAt && <p><b>Shipped on:</b> {fmtDate(order.shipment.shippedAt)}</p>}
          {order.shipment.trackingUrl && (
            <a href={order.shipment.trackingUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold text-brand-dark underline">
              Track on carrier site →
            </a>
          )}
        </div>
      )}

      <div>
        <h3 className="mb-3 text-lg font-semibold">Updates</h3>
        <ul className="space-y-3 border-l-2 border-brand/50 pl-4">
          {[...order.timeline].reverse().map((t: any, i: number) => (
            <li key={i} className="text-sm">
              <p className="font-semibold">{STATUS_LABEL[t.status as OrderStatus] ?? t.status}</p>
              {t.note && <p className="text-ink/70">{t.note}</p>}
              <p className="text-xs text-ink/50">{fmtDateTime(t.at)}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
