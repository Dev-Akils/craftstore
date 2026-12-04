import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User";
import Product from "../src/models/Product";

const products = [
  { title: "Handmade Crochet Tote Bag", price: 899, stock: 12, category: "Crochet", description: "Soft cotton yarn tote, crocheted by hand. Fits a laptop and a lunch box." },
  { title: "Macrame Wall Hanging", price: 1499, stock: 6, category: "Macrame", description: "Boho macrame wall art in natural cotton cord with a driftwood rod." },
  { title: "Resin Flower Coaster Set (4)", price: 749, stock: 20, category: "Resin Art", description: "Pressed real flowers set in clear resin. Heat resistant." },
  { title: "Hand Embroidered Hoop Art", price: 1099, stock: 0, isMadeToOrder: true, category: "Embroidery", description: "Custom floral embroidery in a 6 inch bamboo hoop. Made to order in 5-7 days." },
  { title: "Soy Wax Scented Candle", price: 499, stock: 30, category: "Candles", description: "Hand poured soy candle, 40 hour burn time." },
  { title: "Clay Floral Earrings", price: 349, stock: 25, category: "Jewellery", description: "Lightweight polymer clay earrings, hand painted." },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI!);

  const email = (process.env.ADMIN_EMAIL || "admin@craftstore.com").toLowerCase();
  if (!(await User.findOne({ email }))) {
    await User.create({
      name: "Store Admin",
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123", 10),
      role: "admin",
    });
    console.log("Admin created:", email);
  }

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(
      products.map((p, i) => ({
        ...p,
        slug: p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + (i + 1),
        images: [],
      }))
    );
    console.log("Sample products added");
  }
  await mongoose.disconnect();
})();
