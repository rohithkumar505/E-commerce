"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { useAdminUsers } from "@/hooks/useAdminUsers";

const ADMIN_EMAIL = "admin@velvora.com";
const STAFF_EMAIL = "staff@velvora.com";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const { users, loading } = useAdminUsers();

  if (user?.role !== "superadmin") {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-3xl">🔐</p>
        <p className="mt-3 font-display text-xl font-bold">Superadmin only</p>
        <p className="mt-2 text-sm text-slate-500">
          Ask the store owner to manage team roles and global settings.
        </p>
      </div>
    );
  }

  const team = users.filter((u) => u.role !== "customer");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Store configuration and team access.</p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <header className="border-b border-slate-100 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Team & Roles</p>
        </header>
        {loading ? (
          <div className="animate-pulse px-5 py-8 text-center text-sm text-slate-400">Loading team…</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-2.5 font-semibold">Member</th>
                <th className="px-5 py-2.5 font-semibold">Role</th>
              </tr>
            </thead>
            <tbody>
              {team.map((u) => (
                <tr key={u.id} className="border-t border-slate-50">
                  <td className="px-5 py-3 font-medium">{u.name}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize ${
                        u.role === "superadmin"
                          ? "bg-brand/10 text-brand"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                </tr>
              ))}
              {team.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-5 py-6 text-center text-sm text-slate-400">
                    No team members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Store Details</p>
        <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-slate-400">Store name</dt><dd>Velvora Clothing Pvt. Ltd.</dd>
          <dt className="text-slate-400">Currency</dt><dd>INR (₹)</dd>
          <dt className="text-slate-400">GSTIN</dt><dd className="font-mono">27AABCV1234F1Z5</dd>
          <dt className="text-slate-400">Free shipping above</dt><dd>₹999</dd>
          <dt className="text-slate-400">Return window</dt><dd>14 days</dd>
        </dl>
      </section>

      <section className="rounded-xl border border-dashed border-slate-300 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Admin Credentials</p>
        <ul className="mt-2 space-y-1 font-mono text-xs text-slate-600">
          <li>superadmin — {ADMIN_EMAIL} / admin123</li>
          <li>staff — {STAFF_EMAIL} / staff123</li>
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
          Staff can access dashboard, orders &amp; customers but not Settings.
        </p>
      </section>
    </div>
  );
}
