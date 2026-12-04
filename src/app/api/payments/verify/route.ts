import { NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { adjustStock } from "@/lib/orders";
import { sendStatusEmail } from "@/lib/mail";
import Order from "@/models/Order";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  await connectDB();
  const order = await Order.findOne({ _id: orderId, user: session.user.id });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (expected !== razorpay_signature || order.payment.razorpayOrderId !== razorpay_order_id) {
    order.payment.status = "failed";
    await order.save();
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  if (order.payment.status !== "paid") {
    order.payment.status = "paid";
    order.payment.razorpayPaymentId = razorpay_payment_id;
    order.status = "confirmed";
    order.timeline.push({ status: "confirmed", note: "Payment received" });
    await adjustStock(order, 1);
    await order.save();
    if (session.user.email) await sendStatusEmail(session.user.email, order);
  }
  return NextResponse.json({ ok: true, orderNumber: order.orderNumber });
}
