"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "▦" },
  { href: "/admin/products", label: "Products", icon: "🏷" },
  { href: "/admin/orders", label: "Orders", icon: "📦" },
  { href: "/admin/customers", label: "Customers", icon: "👥" },
  { href: "/admin/coupons", label: "Coupons", icon: "🎟" },
  { href: "/admin/settings", label: "Settings", icon: "⚙", superOnly: true },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, login } = useAuth();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!ready || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        {!ready ? (
          <p className="animate-pulse text-sm text-slate-400">Loading Seller Panel…</p>
        ) : (
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="font-display text-2xl font-bold text-white">Velvora Seller Panel</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Restricted area for Velvora team members.
            </p>
            <button
              onClick={() => login("admin@velvora.com", "admin123")}
              className="mt-6 w-full rounded-lg bg-brand py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark"
            >
              Sign in as Demo Superadmin
            </button>
            <p className="mt-3 font-mono text-[11px] text-slate-500">
              admin@velvora.com · admin123
            </p>
            <Link href="/" className="mt-4 block text-[11px] text-slate-500 hover:text-white">
              ← Back to storefront
            </Link>
          </div>
        )}
      </div>
    );
  }

  if (user.role !== "admin" && user.role !== "superadmin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="w-full max-w-sm rounded-2xl border border-red-900/40 bg-slate-900 p-8 text-center">
          <p className="text-3xl">🔒</p>
          <p className="mt-3 font-display text-xl font-bold text-white">Access denied</p>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            You are signed in as a customer. The Seller Panel needs an admin account
            (admin@velvora.com / admin123).
          </p>
          <Link href="/" className="mt-5 inline-block rounded-lg border border-slate-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:bg-slate-800">
            Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const nav = NAV.filter((item) => !item.superOnly || user.role === "superadmin");

  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-slate-950 md:flex">
        <div className="border-b border-slate-800 px-5 py-5">
          <p className="font-display text-lg font-bold text-white">Velvora</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">
            Seller Panel
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4 text-sm">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition ${
                  active
                    ? "bg-brand text-white"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-800 px-4 py-4">
          <p className="truncate text-xs font-semibold text-slate-300">{user.name}</p>
          <p className="truncate text-[10px] uppercase tracking-wider text-brand">{user.role}</p>
          <Link href="/" className="mt-2 block text-[11px] text-slate-500 hover:text-white">
            ← View storefront
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 md:px-8">
          <p className="font-semibold">Seller Panel</p>
          <div className="flex items-center gap-2 overflow-x-auto text-[11px] font-semibold uppercase tracking-wider md:hidden">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 ${
                  pathname === item.href ? "bg-brand text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <Link href="/" className="hidden shrink-0 text-xs font-medium text-slate-400 hover:text-brand md:block">
            View storefront →
          </Link>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}
