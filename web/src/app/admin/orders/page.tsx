"use client";

import { useState, useSyncExternalStore } from "react";
import { StatusPill } from "@/components/admin/StatusPill";
import type { Order } from "@/types/order";
import { formatPrice } from "@/lib/products";
import {
  getOrders,
  getServerOrders,
  setOrderStatus,
  subscribeOrders,
} from "@/lib/orders-store";

const STATUSES: Order["status"][] = ["placed", "packed", "shipped", "delivered", "cancelled"];

export default function AdminOrdersPage() {
  const orders = useSyncExternalStore(subscribeOrders, getOrders, getServerOrders);
  const [filter, setFilter] = useState<"all" | Order["status"]>("all");

  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Update fulfilment status per order.</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
        >
          <option value="all">All statuses ({orders.length})</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s} ({orders.filter((o) => o.status === s).length})
            </option>
          ))}
        </select>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center text-sm text-slate-400">
          No orders here yet.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Items</th>
                <th className="px-5 py-3 font-semibold">Payment</th>
                <th className="px-5 py-3 font-semibold">Total</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs font-bold">{o.id}</p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(o.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      {" · "}
                      {o.delivery}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{o.address.fullName}</p>
                    <p className="text-[11px] text-slate-400">{o.email}</p>
                  </td>
                  <td className="px-5 py-3.5">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td className="px-5 py-3.5 capitalize">{o.paymentMethod}</td>
                  <td className="px-5 py-3.5 font-semibold">{formatPrice(o.amounts.total)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <StatusPill status={o.status} />
                      <select
                        value={o.status}
                        onChange={(e) => setOrderStatus(o.id, e.target.value as Order["status"])}
                        aria-label={`Change status for ${o.id}`}
                        className="rounded-md border border-slate-300 px-1.5 py-1 text-xs outline-none focus:border-brand"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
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
