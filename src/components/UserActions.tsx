"use client";
import { useRouter } from "next/navigation";

export default function UserActions({ user, isSelf }: { user: any; isSelf: boolean }) {
  const router = useRouter();
  async function patch(body: object) {
    const res = await fetch(`/api/admin/users/${user._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) alert((await res.json()).error);
    router.refresh();
  }
  if (isSelf) return <span className="text-xs text-ink/40">You</span>;
  return (
    <div className="flex gap-4">
      <button className="text-brand-dark underline" onClick={() => patch({ role: user.role === "admin" ? "customer" : "admin" })}>
        {user.role === "admin" ? "Make customer" : "Make admin"}
      </button>
      <button className="text-red-500 underline" onClick={() => patch({ isBlocked: !user.isBlocked })}>
        {user.isBlocked ? "Unblock" : "Block"}
      </button>
    </div>
  );
}
