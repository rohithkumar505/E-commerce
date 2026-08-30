"use client";

import { useSyncExternalStore, useState } from "react";
import {
  addCoupon,
  deleteCoupon,
  getCoupons,
  subscribeCoupons,
  toggleCoupon,
} from "@/lib/coupons";
import type { Coupon } from "@/data/coupons";

export default function AdminCouponsPage() {
  const coupons = useSyncExternalStore(subscribeCoupons, getCoupons, () => []);
  const [code, setCode] = useState("");
  const [type, setType] = useState<Coupon["type"]>("percent");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("999");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  function onCreate() {
    setError(null);
    const cleanCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,14}$/.test(cleanCode))
      return fail("Code must be 4–14 letters/numbers (e.g. SUMMER20).");
    if (coupons.some((c) => c.code === cleanCode)) return fail(`${cleanCode} already exists.`);
    const num = Number(value);
    if (!Number.isFinite(num) || num <= 0) return fail("Enter a valid discount value.");
    if (type === "percent" && num > 90) return fail("Percentage cannot exceed 90%.");

    addCoupon({
      code: cleanCode,
      label:
        type === "freeship"
          ? "Free shipping"
          : type === "flat"
            ? `Flat ₹${num} off`
            : `${num}% off`,
      type,
      value: type === "freeship" ? undefined : num,
      minOrder: Number(minOrder) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
      active: true,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
    setCode("");
    setValue("10");

    function fail(msg: string) {
      setError(msg);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Coupons</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create promo codes — they appear in the storefront checkout instantly.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">New Coupon</p>
        {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CODE"
            className={`${field} font-mono uppercase`}
          />
          <select value={type} onChange={(e) => setType(e.target.value as Coupon["type"])} className={field}>
            <option value="percent">% off</option>
            <option value="flat">₹ flat off</option>
            <option value="freeship">Free shipping</option>
          </select>
          {type !== "freeship" && (
            <input
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
              placeholder={type === "percent" ? "% off" : "₹ off"}
              inputMode="numeric"
              className={`${field} w-28`}
            />
          )}
          <button
            onClick={onCreate}
            className="rounded-lg bg-brand px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark"
          >
            Create
          </button>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <input
            value={minOrder}
            onChange={(e) => setMinOrder(e.target.value.replace(/\D/g, ""))}
            placeholder="Min cart value ₹ (default 0)"
            inputMode="numeric"
            className={field}
          />
          {type === "percent" && (
            <input
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value.replace(/\D/g, ""))}
              placeholder="Max discount cap ₹ (optional)"
              inputMode="numeric"
              className={field}
            />
          )}
        </div>
        {added && (
          <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Coupon created and live on the storefront.
          </p>
        )}
      </section>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="px-5 py-3 font-semibold">Code</th>
              <th className="px-5 py-3 font-semibold">Benefit</th>
              <th className="px-5 py-3 font-semibold">Min order</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.code} className="border-b border-slate-50 last:border-none hover:bg-slate-50/60">
                <td className="px-5 py-3.5 font-mono font-bold">{c.code}</td>
                <td className="px-5 py-3.5 text-slate-600">{c.label}</td>
                <td className="px-5 py-3.5 text-slate-500">
                  {c.minOrder > 0 ? `₹${c.minOrder.toLocaleString("en-IN")}` : "Any"}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold ${
                      c.active === false ? "bg-slate-100 text-slate-400" : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {c.active === false ? "Paused" : "Active"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="flex justify-end gap-3 text-xs font-semibold">
                    <button onClick={() => toggleCoupon(c.code)} className="text-brand hover:underline">
                      {c.active === false ? "Activate" : "Pause"}
                    </button>
                    <button onClick={() => deleteCoupon(c.code)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10";
