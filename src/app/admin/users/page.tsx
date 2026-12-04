import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { fmtDate, serialize } from "@/lib/utils";
import User from "@/models/User";
import Order from "@/models/Order";
import UserActions from "@/components/UserActions";

export const dynamic = "force-dynamic";

export default async function AdminUsers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const session = await auth();
  await connectDB();

  const safe = q?.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const users: any[] = serialize(
    await User.find(safe ? { $or: [{ name: new RegExp(safe, "i") }, { email: new RegExp(safe, "i") }] } : {})
      .sort({ createdAt: -1 }).limit(200).lean()
  );
  const counts = await Order.aggregate([{ $group: { _id: "$user", n: { $sum: 1 } } }]);
  const orderCount = new Map(counts.map((c: any) => [String(c._id), c.n]));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Users</h1>
      <form className="flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search name or email…" className="input max-w-xs" />
        <button className="btn btn-primary">Search</button>
      </form>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-light/50 text-xs uppercase tracking-wide">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Orders</th><th className="p-3">Joined</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="p-3 font-semibold">{u.name}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.role}</td>
                <td className="p-3">{orderCount.get(u._id) ?? 0}</td>
                <td className="p-3">{fmtDate(u.createdAt)}</td>
                <td className="p-3">{u.isBlocked ? <span className="text-red-500">Blocked</span> : "Active"}</td>
                <td className="p-3"><UserActions user={u} isSelf={u._id === session!.user.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
