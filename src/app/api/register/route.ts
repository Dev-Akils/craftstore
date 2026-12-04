import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import User from "@/models/User";

export async function POST(req: Request) {
  const parsed = registerSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  await connectDB();
  const email = parsed.data.email.toLowerCase();
  if (await User.findOne({ email })) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }
  await User.create({
    name: parsed.data.name,
    email,
    password: await bcrypt.hash(parsed.data.password, 10),
  });
  return NextResponse.json({ ok: true }, { status: 201 });
}
