"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/products/ProductCard";
import { findByIdIn, useCatalogList } from "@/lib/catalog-store";
import {
  getRecent,
  getServerRecent,
  subscribeRecent,
} from "@/lib/recent-store";

export function RecentStrip({
  title = "Recently Viewed",
  excludeId,
}: {
  title?: string;
  excludeId?: string;
}) {
  const ids = useSyncExternalStore(subscribeRecent, getRecent, getServerRecent);
  const catalog = useCatalogList();
  const products = ids
    .filter((id) => id !== excludeId)
    .map((id) => findByIdIn(catalog, id))
    .filter((p) => p !== undefined)
    .slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section className="border-t border-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold md:text-3xl">{title}</h2>
          <Link href="/account/orders" className="hidden text-xs font-semibold uppercase tracking-wider text-brand hover:underline sm:block">
            Your account →
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
