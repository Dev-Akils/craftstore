import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { shipmentSchema } from "@/lib/validators";
import { adjustStock } from "@/lib/orders";
import { sendStatusEmail } from "@/lib/mail";
import Order from "@/models/Order";
import User from "@/models/User";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = shipmentSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { status, carrier, trackingNumber, trackingUrl, note } = parsed.data;

  const { id } = await params;
  await connectDB();
  const order = await Order.findById(id);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (status === "shipped" && !trackingNumber && !order.shipment?.trackingNumber) {
    return NextResponse.json({ error: "Add a tracking number before marking as shipped" }, { status: 400 });
  }

  order.status = status;
  if (carrier || trackingNumber || trackingUrl) {
    order.shipment = {
      ...(order.shipment?.toObject?.() ?? {}),
      carrier: carrier ?? order.shipment?.carrier,
      trackingNumber: trackingNumber ?? order.shipment?.trackingNumber,
      trackingUrl: trackingUrl ?? order.shipment?.trackingUrl,
    };
  }
  if (status === "shipped") order.shipment.shippedAt = new Date();
  if (status === "delivered") {
    order.shipment.deliveredAt = new Date();
    if (order.payment.method === "cod") order.payment.status = "paid";
  }
  if (status === "cancelled" && order.stockDeducted) await adjustStock(order, -1);

  order.timeline.push({ status, note: note ?? "" });
  await order.save();

  const user = await User.findById(order.user);
  if (user?.email) await sendStatusEmail(user.email, order);

  return NextResponse.json(order);
}
