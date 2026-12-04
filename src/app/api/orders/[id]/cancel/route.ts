import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { adjustStock } from "@/lib/orders";
import Order from "@/models/Order";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await connectDB();
  const order = await Order.findOne({ _id: id, user: session.user.id });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!["placed", "confirmed"].includes(order.status)) {
    return NextResponse.json(
      { error: "This order is already being made or shipped. Please contact us to cancel." },
      { status: 400 }
    );
  }
  if (order.stockDeducted) await adjustStock(order, -1);
  order.status = "cancelled";
  if (order.payment.status === "paid") order.payment.status = "refunded";
  order.timeline.push({ status: "cancelled", note: "Cancelled by customer" });
  await order.save();
  return NextResponse.json({ ok: true });
}
