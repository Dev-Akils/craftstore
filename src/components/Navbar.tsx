import Link from "next/link";
import { auth } from "@/lib/auth";
import { logoutAction } from "@/app/actions";
import CartLink from "./CartLink";

export default async function Navbar() {
  const session = await auth();
  const user = session?.user as any;

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-2xl font-bold">
          Craft<span className="text-brand-dark">Store</span>
        </Link>
        <div className="flex items-center gap-5 text-sm font-medium">
          <Link href="/products" className="hover:text-brand-dark">Shop</Link>
          <Link href="/track" className="hover:text-brand-dark">Track order</Link>
          {user?.role === "admin" && <Link href="/admin" className="hover:text-brand-dark">Admin</Link>}
          {user ? (
            <>
              <Link href="/account" className="hover:text-brand-dark">{user.name?.split(" ")[0]}</Link>
              <form action={logoutAction}><button className="hover:text-brand-dark">Logout</button></form>
            </>
          ) : (
            <Link href="/login" className="hover:text-brand-dark">Login</Link>
          )}
          <CartLink />
        </div>
      </nav>
    </header>
  );
}
