"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProductArt } from "@/components/products/ProductArt";
import { formatPrice } from "@/lib/products";
import {
  advanceOrderStatus,
  getOrders,
  getServerOrders,
  subscribeOrders,
} from "@/lib/orders-store";
import {
  getReturns,
  getServerReturns,
  requestReturn,
  subscribeReturns,
} from "@/lib/returns-store";

const RETURN_REASONS = [
  "Size issue",
  "Damaged / Defective",
  "Wrong item received",
  "Not as pictured",
  "Changed my mind",
];

const TIMELINE = [
  { key: "placed", label: "Order Placed", offsetDays: 0 },
  { key: "packed", label: "Packed", offsetDays: 1 },
  { key: "shipped", label: "Shipped", offsetDays: 2 },
  { key: "delivered", label: "Delivered", offsetDays: -1 },
] as const;

export default function OrderConfirmationPage() {
  const params = useParams<{ id: string }>();
  const orders = useSyncExternalStore(subscribeOrders, getOrders, getServerOrders);
  const returns = useSyncExternalStore(subscribeReturns, getReturns, getServerReturns);
  const order = orders.find((o) => o.id === params.id);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnItems, setReturnItems] = useState<string[]>([]);
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [comment, setComment] = useState("");
  const [returnError, setReturnError] = useState<string | null>(null);

  if (!order) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-28 text-center">
        <p className="font-display text-2xl font-bold">Order not found</p>
        <p className="mt-2 text-sm text-neutral-500">
          This order doesn&apos;t exist in this browser&apos;s history.
        </p>
        <Link href="/" className="mt-6 rounded-full bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark">
          Back to Home
        </Link>
      </main>
    );
  }

  const placedDate = new Date(order.placedAt);
  const etaMs =
    placedDate.getTime() + (order.delivery === "express" ? 2 : 4) * 86400000;
  const etaLabel = new Date(etaMs).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const paymentLabels: Record<string, string> = {
    upi: "UPI",
    card: "Card Payment",
    netbanking: `Net Banking`,
    cod: "Cash on Delivery",
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 md:px-10">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-16 w-16 animate-rise items-center justify-center rounded-full bg-emerald-100">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>
        <h1 className="mt-5 font-display text-3xl font-bold">Order confirmed!</h1>
        <p className="mt-2 text-sm text-neutral-500">
          Order <span className="font-mono font-semibold text-ink">{order.id}</span> ·{" "}
          confirmation sent to <strong className="text-ink">{order.email}</strong>
        </p>
      </div>

      <section className="mt-10 rounded-2xl border border-neutral-200 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">
            Delivery Timeline
          </p>
          {order.status === "delivered" ? (
            !returns[order.id] && (
              <button
                onClick={() => {
                  setReturnItems(order.items.map((i) => `${i.productId}|${i.size}|${i.color}`));
                  setShowReturnModal(true);
                }}
                className="rounded-lg border border-brand px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-brand transition hover:bg-brand hover:text-white"
              >
                Request Return / Exchange
              </button>
            )
          ) : (
            order.status !== "cancelled" && (
              <button
                onClick={() => advanceOrderStatus(order.id)}
                className="text-[10px] uppercase tracking-wider text-neutral-300 transition hover:text-brand"
                title="Demo control to simulate shipment progress"
              >
                ⚡ Demo: advance shipment
              </button>
            )
          )}
        </div>

        {returns[order.id] && (
          <div className="mb-5 rounded-xl bg-orange-50 px-4 py-3 text-sm leading-relaxed text-orange-700">
            <strong>Return requested</strong> — reason: {returns[order.id].reason}. Pickup will be
            scheduled in 2–3 days; refund hits your account within 5–7 days after pickup.
          </div>
        )}
        {order.status === "delivered" && !returns[order.id] && (
          <p className="mb-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            Delivered! We hope you love it. You can request a return or exchange within 14 days.
          </p>
        )}
        <div className="mt-6 grid grid-cols-4 gap-2">
          {TIMELINE.map((step, i) => {
            const stageIndex = ["placed", "packed", "shipped", "delivered"].indexOf(order.status);
            const done = i <= stageIndex;
            const date =
              step.offsetDays >= 0
                ? fmt(placedDate.getTime() + step.offsetDays * 864e5)
                : etaLabel;
            return (
              <div key={step.key} className="relative flex flex-col items-center gap-2 text-center">
                {i > 0 && (
                  <span
                    className={`absolute right-1/2 top-3 h-px w-full ${i <= stageIndex ? "bg-brand" : "bg-neutral-200"}`}
                    style={{ transform: "translateX(50%)" }}
                  />
                )}
                <span
                  className={`z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white text-[10px] font-bold ${
                    done ? "border-brand bg-brand text-white" : "border-neutral-300 text-neutral-300"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                <p className={`text-[11px] font-medium ${done ? "text-ink" : "text-neutral-400"}`}>
                  {step.label}
                </p>
                <p className="text-[10px] text-neutral-400">{date}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-6 space-y-3">
        {order.items.map((item) => (
          <div key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-4 rounded-2xl border border-neutral-200 p-4">
            <Link href={`/product/${item.slug}`} className="w-16 shrink-0 overflow-hidden rounded-xl bg-paper">
              <ProductArt art={item.art} colorHex={item.colorHex} className="h-full w-full" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link href={`/product/${item.slug}`} className="truncate text-sm font-semibold hover:text-brand">
                {item.name}
              </Link>
              <p className="mt-0.5 text-xs capitalize text-neutral-400">
                Size: {item.size} · Colour: {item.color} · Qty: {item.qty}
              </p>
            </div>
            <p className="text-sm font-bold">{formatPrice(item.price * item.qty)}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <InfoCard title="Delivery Address">
          <p className="text-sm font-semibold">{order.address.fullName}</p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}, {order.address.city},{" "}
            {order.address.state} — {order.address.pincode}
            <br />
            Phone: {order.address.phone}
          </p>
        </InfoCard>
        <InfoCard title="Payment">
          <p className="text-sm font-semibold">{paymentLabels[order.paymentMethod]}</p>
          <p className="mt-1 text-xs text-neutral-500">
            {order.paymentMethod === "cod"
              ? `Pay ${formatPrice(order.amounts.total)} on delivery`
              : `Paid ${formatPrice(order.amounts.total)} · ${order.id}`}
          </p>
          {order.giftWrap && (
            <p className="mt-2 inline-block rounded bg-gold/15 px-2 py-1 text-[11px] font-medium text-[#8a6414]">
              🎁 Gift wrapped{order.giftMessage ? " with message" : ""}
            </p>
          )}
        </InfoCard>
      </div>

      <section className="mt-6 rounded-2xl border border-neutral-200 p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">Amount Summary</p>
        <dl className="mt-4 space-y-2 text-sm">
          <Row label="Total MRP" value={formatPrice(order.amounts.mrpTotal)} />
          {order.amounts.productDiscount > 0 && (
            <Row label="Product discounts" value={`− ${formatPrice(order.amounts.productDiscount)}`} green />
          )}
          {order.amounts.couponCode && (
            <Row label={`Coupon (${order.amounts.couponCode})`} value={`− ${formatPrice(order.amounts.couponDiscount)}`} green />
          )}
          <Row label="Shipping" value={order.amounts.shippingFee === 0 ? "FREE" : formatPrice(order.amounts.shippingFee)} green={order.amounts.shippingFee === 0} />
          {order.amounts.codFee > 0 && <Row label="COD fee" value={formatPrice(order.amounts.codFee)} />}
          {order.amounts.giftWrapFee > 0 && <Row label="Gift wrap" value={formatPrice(order.amounts.giftWrapFee)} />}
          <div className="border-t border-neutral-100 pt-3">
            <Row label="Total paid" value={formatPrice(order.amounts.total)} bold />
          </div>
        </dl>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/order/${order.id}/invoice`}
          className="rounded-full bg-ink px-7 py-3 text-xs font-semibold uppercase tracking-wider text-paper transition hover:bg-neutral-700"
        >
          View Invoice
        </Link>
        <Link
          href="/"
          className="rounded-full border border-neutral-300 px-7 py-3 text-xs font-semibold uppercase tracking-wider transition hover:bg-neutral-50"
        >
          Continue Shopping
        </Link>
      </div>

      {showReturnModal && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
          <button
            aria-label="Close return form"
            onClick={() => setShowReturnModal(false)}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-rise">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-bold">Return / Exchange</p>
              <button onClick={() => setShowReturnModal(false)} aria-label="Close" className="text-2xl leading-none text-neutral-400 hover:text-ink">
                ×
              </button>
            </div>
            {returnError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{returnError}</p>
            )}
            <p className="mb-3 mt-4 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              Select items to return
            </p>
            <div className="space-y-2.5">
              {order.items.map((item) => {
                const key = `${item.productId}|${item.size}|${item.color}`;
                const checked = returnItems.includes(key);
                return (
                  <label key={key} className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-200 p-2.5 text-sm transition hover:border-neutral-400">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setReturnItems((prev) =>
                          prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
                        )
                      }
                      className="h-4 w-4 accent-[#7a1f3d]"
                    />
                    <span className="min-w-0 flex-1 truncate">{item.name}</span>
                    <span className="text-xs capitalize text-neutral-400">{item.size} · {item.color}</span>
                  </label>
                );
              })}
            </div>
            <p className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-neutral-500">Reason</p>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm outline-none focus:border-brand"
            >
              {RETURN_REASONS.map((r) => (<option key={r}>{r}</option>))}
            </select>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Additional details (optional)"
              className="mt-3 w-full resize-none rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
            />
            <button
              onClick={() => {
                if (returnItems.length === 0)
                  return setReturnError("Select at least one item to return.");
                requestReturn(order.id, returnItems, reason, comment.trim() || undefined);
                setShowReturnModal(false);
                setReturnError(null);
              }}
              className="mt-4 w-full rounded-xl bg-brand py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
            >
              Submit Return Request
            </button>
            <p className="mt-2.5 text-center text-[11px] text-neutral-400">
              Free pickup · Refund in 5–7 days after pickup
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-6">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">{title}</p>
      {children}
    </div>
  );
}

function Row({ label, value, bold = false, green = false }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-semibold" : "text-neutral-500"}>{label}</dt>
      <dd className={`${bold ? "font-display text-lg font-bold" : "font-medium"} ${green ? "text-emerald-700" : ""}`}>{value}</dd>
    </div>
  );
}

function fmt(ms: number): string {
  return new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
