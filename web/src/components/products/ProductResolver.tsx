"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProductDetail } from "@/components/products/ProductDetail";
import { findBySlugIn, useCatalogList } from "@/lib/catalog-store";

export function ProductResolver({ slug }: { slug: string }) {
  const catalog = useCatalogList();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const product = findBySlugIn(catalog, slug);

  if (product) return <ProductDetail product={product} />;

  if (!mounted) {
    return (
      <div className="flex flex-1 items-center justify-center py-32 text-sm text-neutral-400">
        Loading product…
      </div>
    );
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-28 text-center">
      <p className="font-display text-2xl font-bold">Product not found</p>
      <p className="mt-2 text-sm text-neutral-500">
        It may have been removed from the catalog.
      </p>
      <Link href="/" className="mt-6 rounded-full bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark">
        Back to Home
      </Link>
    </main>
  );
}
