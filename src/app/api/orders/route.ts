import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { orderSchema } from "@/lib/validators";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "@/lib/constants";
import { adjustStock, newOrderNumber } from "@/lib/orders";
import { sendStatusEmail } from "@/lib/mail";
import Order from "@/models/Order";
import Product from "@/models/Product";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await connectDB();
  const orders = await Order.find({ user: session.user.id }).sort({ createdAt: -1 });
  return NextResponse.json(orders);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Please log in to place an order" }, { status: 401 });

  const parsed = orderSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { items: cart, shippingAddress, method } = parsed.data;

  if (method === "razorpay" && !process.env.RAZORPAY_KEY_ID) {
    return NextResponse.json({ error: "Online payment is not configured. Choose Cash on Delivery." }, { status: 400 });
  }

  await connectDB();
  const products = await Product.find({ _id: { $in: cart.map((i) => i.productId) }, isActive: true });

  // Prices and stock are always checked on the server, never trusted from the client.
  let items;
  try {
    items = cart.map((c) => {
      const p = products.find((p: any) => p.id === c.productId);
      if (!p) throw new Error("A product in your cart is no longer available");
      if (!p.isMadeToOrder && p.stock < c.qty) throw new Error(`Only ${p.stock} left of "${p.title}"`);
      return { product: p._id, title: p.title, price: p.price, qty: c.qty, image: p.images?.[0] };
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;

  let razorpay: { orderId: string; amount: number; key: string } | undefined;
  let rzpOrderId: string | undefined;
  if (method === "razorpay") {
    const rzp = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
    const rzpOrder = await rzp.orders.create({ amount: total * 100, currency: "INR" });
    rzpOrderId = rzpOrder.id;
    razorpay = { orderId: rzpOrder.id, amount: total * 100, key: process.env.RAZORPAY_KEY_ID! };
  }

  const isCod = method === "cod";
  const order = await Order.create({
    orderNumber: newOrderNumber(),
    user: session.user.id,
    items,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    status: isCod ? "confirmed" : "placed",
    payment: { method, status: "pending", razorpayOrderId: rzpOrderId },
    timeline: [
      { status: "placed", note: isCod ? "Order placed (Cash on Delivery)" : "Order placed, awaiting payment" },
      ...(isCod ? [{ status: "confirmed", note: "Order confirmed" }] : []),
    ],
  });

  if (isCod) {
    await adjustStock(order, 1);
    await order.save();
    if (session.user.email) await sendStatusEmail(session.user.email, order);
  }

  return NextResponse.json({ orderId: order.id, orderNumber: order.orderNumber, razorpay });
}
