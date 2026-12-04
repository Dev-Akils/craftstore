"use client";
import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/actions";

export default function RegisterPage() {
  const [error, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="card mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-bold">Create account</h1>
      <div><label className="label">Name</label><input name="name" required className="input" /></div>
      <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Password</label><input name="password" type="password" minLength={6} required className="input" /></div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Creating…" : "Sign up"}</button>
      <p className="text-center text-sm">Already have an account? <Link href="/login" className="font-semibold text-brand-dark underline">Login</Link></p>
    </form>
  );
}
