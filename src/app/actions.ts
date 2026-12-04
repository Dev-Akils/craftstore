"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import User from "@/models/User";

export async function loginAction(_prev: string | undefined, formData: FormData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: (formData.get("redirectTo") as string) || "/",
    });
  } catch (e) {
    if (e instanceof AuthError) return "Invalid email or password";
    throw e; // lets Next.js handle the redirect
  }
}

export async function registerAction(_prev: string | undefined, formData: FormData) {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return parsed.error.issues[0].message;

  await connectDB();
  const email = parsed.data.email.toLowerCase();
  if (await User.findOne({ email })) return "Email already registered";
  await User.create({ ...parsed.data, email, password: await bcrypt.hash(parsed.data.password, 10) });

  try {
    await signIn("credentials", { email, password: parsed.data.password, redirectTo: "/" });
  } catch (e) {
    if (e instanceof AuthError) return "Account created. Please log in.";
    throw e;
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
