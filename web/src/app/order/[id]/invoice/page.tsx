"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BRAND_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { formatPrice } from "@/lib/products";
import { getOrders, getServerOrders, subscribeOrders } from "@/lib/orders-store";
import { useSyncExternalStore } from "react";

const PAYMENT_LABELS: Record<string, string> = {
  upi: "UPI Payment",
  card: "Card Payment",
  netbanking: "Net Banking",
  cod: "Cash on Delivery",
};

export default function InvoicePage() {
  const params = useParams<{ id: string }>();
  const orders = useSyncExternalStore(subscribeOrders, getOrders, getServerOrders);
  const order = orders.find((o) => o.id === params.id);

  if (!order) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-28 text-center">
        <p className="font-display text-xl font-bold">Invoice not found</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
          Back to Home
        </Link>
      </main>
    );
  }

  const taxableValue = Math.round(order.amounts.total / 1.12);
  const gstAmount = order.amounts.total - taxableValue;

  return (
    <main className="mx-auto max-w-3xl bg-white px-6 py-10 md:px-10 print:py-0">
      <div className="mb-6 flex justify-end print:hidden">
        <button
          onClick={() => window.print()}
          className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
        >
          Print / Save as PDF
        </button>
      </div>

      <header className="flex items-start justify-between border-b-2 border-ink pb-5">
        <div>
          <p className="font-display text-3xl font-bold text-brand">{BRAND_NAME}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            Velvora Retail Pvt. Ltd.
            <br />
            14, Fashion Hub, Andheri East, Mumbai — 400069
            <br />
            GSTIN: 27AABCV1234F1Z5 · {SUPPORT_EMAIL}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">Tax Invoice</p>
          <p className="mt-1 font-mono text-sm font-bold">{order.id}</p>
          <p className="text-[11px] text-neutral-500">
            Date: {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-6 border-b border-neutral-200 py-4 text-[13px]">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Billed & Shipped To</p>
          <p className="font-semibold">{order.address.fullName}</p>
          <p className="leading-relaxed text-neutral-600">
            {order.address.line1}
            {order.address.line2 ? `, ${order.address.line2}` : ""}
            <br />
            {order.address.city}, {order.address.state} — {order.address.pincode}
            <br />
            {order.address.phone} · {order.email}
          </p>
        </div>
        <div className="text-right">
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">Payment Details</p>
          <p className="font-semibold">{PAYMENT_LABELS[order.paymentMethod]}</p>
          <p className="text-neutral-600">
            Status: <span className={order.paymentMethod === "cod" ? "" : "text-emerald-700"}>{order.paymentMethod === "cod" ? "Pay on delivery" : "Paid"}</span>
            <br />
            Delivery: {order.delivery === "express" ? "Express" : "Standard"}
          </p>
        </div>
      </section>

      <table className="mt-5 w-full text-left text-[13px]">
        <thead>
          <tr className="border-b border-ink text-[10px] uppercase tracking-wider text-neutral-500">
            <th className="py-2 pr-2 font-bold">Item</th>
            <th className="py-2 pr-2 font-bold">Variant</th>
            <th className="py-2 pr-2 text-center font-bold">Qty</th>
            <th className="py-2 pr-2 text-right font-bold">Rate</th>
            <th className="py-2 text-right font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={`${item.productId}-${item.size}-${item.color}`} className="border-b border-neutral-100">
              <td className="py-2.5 pr-2">{item.name}</td>
              <td className="py-2.5 pr-2 capitalize text-neutral-500">
                {item.color} / {item.size}
              </td>
              <td className="py-2.5 pr-2 text-center">{item.qty}</td>
              <td className="py-2.5 pr-2 text-right">{formatPrice(item.price)}</td>
              <td className="py-2.5 text-right font-medium">{formatPrice(item.price * item.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 ml-auto w-full max-w-xs space-y-1.5 text-[13px]">
        <Line label="Subtotal" value={formatPrice(order.amounts.mrpTotal - order.amounts.productDiscount)} />
        {order.amounts.productDiscount > 0 && (
          <Line label="Product discounts" value={`− ${formatPrice(order.amounts.productDiscount)}`} />
        )}
        {order.amounts.couponCode && (
          <Line label={`Coupon (${order.amounts.couponCode})`} value={`− ${formatPrice(order.amounts.couponDiscount)}`} />
        )}
        <Line label="Shipping" value={order.amounts.shippingFee === 0 ? "Free" : formatPrice(order.amounts.shippingFee)} />
        {order.amounts.codFee > 0 && <Line label="COD handling" value={formatPrice(order.amounts.codFee)} />}
        {order.amounts.giftWrapFee > 0 && <Line label="Gift wrap" value={formatPrice(order.amounts.giftWrapFee)} />}
        <Line label="Taxable value" value={formatPrice(taxableValue)} />
        <Line label="GST (incl. @12% avg.)" value={formatPrice(gstAmount)} />
        <div className="flex justify-between border-t-2 border-ink pt-2 text-base font-bold">
          <span>Grand Total</span>
          <span>{formatPrice(order.amounts.total)}</span>
        </div>
      </div>

      <footer className="mt-8 border-t border-neutral-200 pt-4 text-[11px] leading-relaxed text-neutral-400">
        <p>
          This is a computer-generated invoice. Prices are inclusive of all applicable taxes under
          mixed GST slab rates. For returns within 14 days, keep this invoice handy.
        </p>
        <p className="mt-2 flex items-end justify-between">
          <span>Thank you for shopping with {BRAND_NAME}.</span>
          <span className="border-t border-neutral-300 px-8 pt-1 italic">Authorised Signatory</span>
        </p>
      </footer>
    </main>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-neutral-600">
      <span>{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
