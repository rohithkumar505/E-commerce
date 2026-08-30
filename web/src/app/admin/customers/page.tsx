"use client";

import { useAdminUsers } from "@/hooks/useAdminUsers";

export default function AdminCustomersPage() {
  const { users, loading } = useAdminUsers();
  const customers = users.filter((u) => u.role === "customer");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Customers</h1>
        <p className="mt-1 text-sm text-slate-500">
          {loading ? "Loading…" : `${customers.length} registered shopper${customers.length === 1 ? "" : "s"}.`}
        </p>
      </div>

      {loading ? (
        <div className="animate-pulse rounded-xl border border-slate-200 bg-white h-48" />
      ) : customers.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center text-sm text-slate-400">
          No customers registered yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Email</th>
                <th className="px-5 py-3 font-semibold">Phone</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-medium">{u.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">—</td>
                  <td className="px-5 py-3.5 text-slate-500">{u.phone ?? "—"}</td>
                  <td className="px-5 py-3.5 text-slate-400">
                    {new Date(u.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
