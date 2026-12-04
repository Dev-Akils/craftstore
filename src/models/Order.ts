import mongoose, { Schema, model, models } from "mongoose";

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product" },
        title: String,
        price: Number,
        qty: Number,
        image: String,
      },
    ],
    shippingAddress: {
      name: String, phone: String, line1: String, line2: String,
      city: String, state: String, pincode: String,
    },
    subtotal: Number,
    shippingFee: Number,
    total: Number,
    payment: {
      method: { type: String, enum: ["razorpay", "cod"] },
      status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
      razorpayOrderId: String,
      razorpayPaymentId: String,
    },
    status: {
      type: String,
      enum: ["placed", "confirmed", "in_production", "packed", "shipped", "out_for_delivery", "delivered", "cancelled"],
      default: "placed",
    },
    stockDeducted: { type: Boolean, default: false },
    shipment: {
      carrier: String,
      trackingNumber: String,
      trackingUrl: String,
      shippedAt: Date,
      deliveredAt: Date,
    },
    timeline: [{ status: String, note: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

export default (models.Order as mongoose.Model<any>) || model("Order", OrderSchema);
