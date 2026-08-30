"use client";

import Link from "next/link";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { formatPrice } from "@/lib/products";
import { getOrders, getServerOrders, subscribeOrders } from "@/lib/orders-store";
import { useSyncExternalStore } from "react";
import { useCatalogList } from "@/lib/catalog-store";
import { StatusPill } from "@/components/admin/StatusPill";
import { variantQty } from "@/lib/products";

export default function AdminDashboardPage() {
  const orders = useSyncExternalStore(subscribeOrders, getOrders, getServerOrders);
  const catalog = useCatalogList();
  const { users } = useAdminUsers();

  const revenue = orders.reduce((s, o) => s + o.amounts.total, 0);
  const customers = users.filter((u) => u.role === "customer");
  const lowStock = catalog.filter((p) =>
    p.colors.some((c) => p.sizes.some((s) => variantQty(p.id, c.name, s) === 0))
  );
  const recent = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live snapshot of your Velvora store.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Total Revenue" value={formatPrice(revenue)} accent />
        <Kpi label="Orders" value={String(orders.length)} />
        <Kpi label="Live Products" value={String(catalog.length)} />
        <Kpi label="Customers" value={String(customers.length)} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Orders</p>
          <Link href="/admin/orders" className="text-xs font-semibold text-brand hover:underline">
            View all →
          </Link>
        </header>
        {recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-slate-400">
            No orders yet — place one from the storefront to see it here instantly.
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-2.5 font-semibold">Order</th>
                <th className="px-5 py-2.5 font-semibold">Customer</th>
                <th className="px-5 py-2.5 font-semibold">Status</th>
                <th className="px-5 py-2.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 last:border-none">
                  <td className="px-5 py-3 font-mono text-xs font-bold">
                    <Link href={`/order/${o.id}`} className="hover:text-brand">{o.id}</Link>
                  </td>
                  <td className="px-5 py-3">{o.address.fullName}</td>
                  <td className="px-5 py-3"><StatusPill status={o.status} /></td>
                  <td className="px-5 py-3 text-right font-semibold">{formatPrice(o.amounts.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <header className="border-b border-slate-100 px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Low / Out of Stock Alerts ({lowStock.length})
          </p>
        </header>
        {lowStock.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400">All variants in stock. 🎉</p>
        ) : (
          <ul className="divide-y divide-slate-50 px-5">
            {lowStock.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                <span className="truncate pr-4">{p.name}</span>
                <Link href="/admin/products" className="shrink-0 text-xs font-semibold text-red-600 hover:underline">
                  Manage stock →
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Kpi({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-5 ${accent ? "border-brand/30 bg-brand/[0.04]" : "border-slate-200 bg-white"}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-1.5 font-display text-2xl font-bold ${accent ? "text-brand" : ""}`}>{value}</p>
    </div>
  );
}
