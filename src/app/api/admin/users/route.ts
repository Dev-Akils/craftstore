import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export async function GET(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const q = new URL(req.url).searchParams.get("q");
  await connectDB();
  const users = await User.find(q ? { $or: [{ name: new RegExp(q, "i") }, { email: new RegExp(q, "i") }] } : {})
    .sort({ createdAt: -1 })
    .limit(200);
  return NextResponse.json(users);
}
