import Link from "next/link";

const links = [
  ["/admin", "Dashboard"],
  ["/admin/orders", "Orders"],
  ["/admin/products", "Products"],
  ["/admin/users", "Users"],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr]">
      <aside className="card h-fit space-y-1 !p-3">
        <p className="px-3 pb-2 text-xs font-bold uppercase tracking-widest text-ink/40">Admin</p>
        {links.map(([href, label]) => (
          <Link key={href} href={href} className="block rounded-xl px-3 py-2 text-sm font-medium hover:bg-brand-light">{label}</Link>
        ))}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
