"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ProductArt } from "@/components/products/ProductArt";
import { formatPrice, variantQty } from "@/lib/products";
import {
  addToCart,
  getCart,
  getServerCart,
  subscribeCart,
} from "@/lib/cart-store";
import { getOrders, getServerOrders, subscribeOrders } from "@/lib/orders-store";
import { getReturns, getServerReturns, subscribeReturns } from "@/lib/returns-store";

const STATUS_STYLES: Record<string, string> = {
  placed: "bg-blue-50 text-blue-700",
  packed: "bg-amber-50 text-amber-700",
  shipped: "bg-violet-50 text-violet-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
};

const STATUS_LABELS: Record<string, string> = {
  placed: "Order Placed",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrdersPage() {
  const orders = useSyncExternalStore(subscribeOrders, getOrders, getServerOrders);
  const returns = useSyncExternalStore(subscribeReturns, getReturns, getServerReturns);
  void useSyncExternalStore(subscribeCart, getCart, getServerCart);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-neutral-300 px-4 py-16 text-center text-sm text-neutral-400">
          No orders yet. Your order history, tracking and invoices will appear here
          after your first purchase.
        </p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const ret = returns[order.id];
            const eta = new Date(
              new Date(order.placedAt).getTime() + (order.delivery === "express" ? 2 : 4) * 864e5
            ).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
            const shownItems = order.items.slice(0, 4);
            return (
              <article key={order.id} className="overflow-hidden rounded-2xl border border-neutral-200">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-paper px-5 py-3.5">
                  <div>
                    <p className="font-mono text-sm font-bold">{order.id}</p>
                    <p className="text-[11px] text-neutral-400">
                      Placed {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {ret && (
                      <span className="rounded-md bg-orange-50 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-orange-600">
                        Return requested
                      </span>
                    )}
                    <span className={`rounded-md px-2 py-1 text-[11px] font-semibold uppercase tracking-wide ${STATUS_STYLES[order.status]}`}>
                      {STATUS_LABELS[order.status]}
                    </span>
                    <span className="text-sm font-bold">{formatPrice(order.amounts.total)}</span>
                  </div>
                </header>

                <div className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="flex gap-2.5">
                    {shownItems.map((item) => (
                      <Link
                        key={`${item.productId}-${item.size}-${item.color}`}
                        href={`/product/${item.slug}`}
                        title={item.name}
                        className="w-14 shrink-0 overflow-hidden rounded-lg bg-paper"
                      >
                        <ProductArt art={item.art} colorHex={item.colorHex} className="h-full w-full" />
                      </Link>
                    ))}
                    {order.items.length > 4 && (
                      <Link
                        href={`/order/${order.id}`}
                        className="flex h-14 w-14 items-center justify-center rounded-lg bg-neutral-100 text-xs font-bold text-neutral-500"
                      >
                        +{order.items.length - 4}
                      </Link>
                    )}
                  </div>
                  <p className="min-w-40 flex-1 text-xs leading-relaxed text-neutral-500">
                    {order.delivery === "express" ? "Express" : "Standard"} delivery ·{" "}
                    {order.status === "delivered"
                      ? "Delivered"
                      : `arriving by ${eta}`}
                  </p>
                  <div className="flex flex-wrap gap-2.5 text-[11px] font-semibold uppercase tracking-wider">
                    <Link href={`/order/${order.id}`} className="rounded-lg border border-brand px-4 py-2 text-brand transition hover:bg-brand hover:text-white">
                      Track Order
                    </Link>
                    <Link href={`/order/${order.id}/invoice`} className="rounded-lg border border-neutral-300 px-4 py-2 transition hover:bg-neutral-50">
                      Invoice
                    </Link>
                    <button
                      onClick={() =>
                        order.items.forEach((i) => {
                          if (variantQty(i.productId, i.color, i.size) > 0)
                            addToCart({
                              productId: i.productId,
                              slug: i.slug,
                              name: i.name,
                              price: i.price,
                              size: i.size,
                              color: i.color,
                            }, i.qty);
                        })
                      }
                      className="rounded-lg border border-neutral-300 px-4 py-2 transition hover:bg-neutral-50"
                    >
                      Reorder
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
