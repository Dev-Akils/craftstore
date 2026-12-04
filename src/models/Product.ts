import mongoose, { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    images: [String],
    category: { type: String, default: "Other" },
    stock: { type: Number, default: 0 },
    isMadeToOrder: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
ProductSchema.index({ title: "text", description: "text" });

export default (models.Product as mongoose.Model<any>) || model("Product", ProductSchema);
