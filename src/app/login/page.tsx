"use client";
import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { loginAction } from "@/app/actions";

function LoginForm() {
  const [error, action, pending] = useActionState(loginAction, undefined);
  const redirectTo = useSearchParams().get("callbackUrl") || "/";
  return (
    <form action={action} className="card mx-auto max-w-sm space-y-4">
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <input type="hidden" name="redirectTo" value={redirectTo} />
      <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Password</label><input name="password" type="password" required className="input" /></div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Logging in…" : "Login"}</button>
      <p className="text-center text-sm">New here? <Link href="/register" className="font-semibold text-brand-dark underline">Create an account</Link></p>
    </form>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
