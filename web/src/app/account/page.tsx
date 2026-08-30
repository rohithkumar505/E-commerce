"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  getPoints,
  getServerPoints,
  subscribePoints,
} from "@/lib/loyalty";

export default function AccountOverviewPage() {
  const { user } = useAuth();
  const coins = useSyncExternalStore(subscribePoints, getPoints, getServerPoints);
  const [referralCode] = useState(() =>
    user?.name
      ? `${user.name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 8)}${Date.now().toString(36).slice(-4)}`
      : "velvora"
  );
  const [copied, setCopied] = useState(false);

  if (!user) return null;
  const defaultAddress = user.addresses.find((a) => a.isDefault);
  const ordersCount = getOrdersCount();

  function copyReferral() {
    const text = `Shop at Velvora with my code ${referralCode.toUpperCase()} — you get ₹200 off your first order!`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      alert(text);
    }
  }

  function getOrdersCount(): number {
    try {
      const orders = JSON.parse(localStorage.getItem("velvora_orders") ?? "[]") as unknown[];
      return orders.length;
    } catch {
      return 0;
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Account Overview</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-neutral-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
              Profile
            </h2>
            <Link href="/account/profile" className="text-sm font-medium text-brand hover:underline">
              Edit
            </Link>
          </div>
          <p className="mt-4 font-semibold">{user.name}</p>
          <p className="text-sm text-neutral-500">{user.email}</p>
          <p className="text-sm text-neutral-500">{user.phone || "No phone added yet"}</p>
        </section>

        <section className="rounded-xl border border-neutral-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
              Default Address
            </h2>
            <Link href="/account/addresses" className="text-sm font-medium text-brand hover:underline">
              Manage
            </Link>
          </div>
          {defaultAddress ? (
            <div className="mt-4 text-sm leading-relaxed text-neutral-600">
              <p className="font-semibold text-neutral-900">
                {defaultAddress.fullName}{" "}
                <span className="ml-1 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] uppercase text-neutral-500">
                  {defaultAddress.type}
                </span>
              </p>
              <p>
                {defaultAddress.line1}
                {defaultAddress.line2 ? `, ${defaultAddress.line2}` : ""}, {defaultAddress.city},{" "}
                {defaultAddress.state} — {defaultAddress.pincode}
              </p>
              <p>Phone: {defaultAddress.phone}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-neutral-500">
              No address saved yet. Add one for faster checkout.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-neutral-200 p-6 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
              Recent Orders
            </h2>
            <Link href="/account/orders" className="text-sm font-medium text-brand hover:underline">
              View all
            </Link>
          </div>
          {ordersCount > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-neutral-600">
              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
                {ordersCount} order{ordersCount > 1 ? "s" : ""} placed
              </span>
              <Link href="/account/orders" className="text-xs font-semibold uppercase tracking-wider text-brand hover:underline">
                Track them →
              </Link>
            </div>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed border-neutral-300 px-4 py-10 text-center text-sm text-neutral-400">
              No orders yet — they will appear here after your first purchase.
            </p>
          )}
        </section>

        <section className="flex items-center gap-5 rounded-xl border border-neutral-200 bg-gradient-to-br from-[#fdf6e7] to-white p-6">
          <span className="text-4xl">🪙</span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
              Velvora Coins
            </h2>
            <p className="font-display text-2xl font-bold">{coins}</p>
            <p className="text-xs leading-relaxed text-neutral-500">
              Earn 1 coin per ₹100 spent. Redeem at checkout soon.
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-neutral-200 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
            Refer & Earn
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            Friend gets ₹200 off, you get ₹200 when they order.
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-dashed border-brand/40 bg-brand/[0.04] px-3 py-2 font-mono text-sm font-bold text-brand">
              {referralCode.toUpperCase()}
            </code>
            <button
              onClick={copyReferral}
              className="shrink-0 rounded-lg bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-paper transition hover:bg-neutral-700"
            >
              {copied ? "Copied ✓" : "Copy"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
