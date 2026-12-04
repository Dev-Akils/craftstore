import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const addressSchema = z.object({
  name: z.string().min(2),
  phone: z.string().regex(/^[0-9]{10}$/, "Enter a 10 digit phone number"),
  line1: z.string().min(3),
  line2: z.string().optional().default(""),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^[0-9]{6}$/, "Enter a 6 digit pincode"),
});

export const orderSchema = z.object({
  items: z.array(z.object({ productId: z.string(), qty: z.number().int().min(1).max(20) })).min(1),
  shippingAddress: addressSchema,
  method: z.enum(["razorpay", "cod"]),
});

export const productSchema = z.object({
  title: z.string().min(2),
  description: z.string().default(""),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0).default(0),
  category: z.string().default("Other"),
  images: z.array(z.string().url()).default([]),
  isMadeToOrder: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const shipmentSchema = z.object({
  status: z.enum([
    "placed", "confirmed", "in_production", "packed",
    "shipped", "out_for_delivery", "delivered", "cancelled",
  ]),
  carrier: z.string().optional(),
  trackingNumber: z.string().optional(),
  trackingUrl: z.string().optional(),
  note: z.string().optional(),
});
