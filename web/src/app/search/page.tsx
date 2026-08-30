"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/products/ProductCard";
import { formatPrice } from "@/lib/products";
import { POPULAR_SEARCHES, searchProducts } from "@/lib/search";
import { useCatalogList } from "@/lib/catalog-store";

type Sort = "" | "price-asc" | "price-desc" | "rating";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper" />}>
      <SearchResults />
    </Suspense>
  );
}

function SearchResults() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const [sort, setSort] = useState<Sort>("");
  const catalog = useCatalogList();

  const results = useMemo(() => searchProducts(q, catalog), [q, catalog]);
  const sorted = useMemo(() => {
    switch (sort) {
      case "price-asc":
        return [...results].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...results].sort((a, b) => b.price - a.price);
      case "rating":
        return [...results].sort((a, b) => b.rating - a.rating);
      default:
        return results;
    }
  }, [results, sort]);

  return (
    <main className="pb-24">
      <div className="border-b border-neutral-100 bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-10">
          <nav className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
            <Link href="/" className="hover:text-brand">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-neutral-600">Search</span>
          </nav>
          {q ? (
            <>
              <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">
                Results for “{q}”
              </h1>
              <p className="mt-2 text-sm text-neutral-500">
                {sorted.length} {sorted.length === 1 ? "match" : "matches"} across ethnic &
                western wear
              </p>
            </>
          ) : (
            <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Search Velvora</h1>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-10">
        {!q ? (
          <div className="py-10 text-center">
            <p className="text-sm text-neutral-500">Try one of these trending searches:</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-neutral-300 px-4 py-2 text-sm capitalize transition hover:border-brand hover:text-brand"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        ) : sorted.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 px-6 py-20 text-center">
            <p className="font-display text-xl font-semibold">
              Nothing found for “{q}”
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-500">
              Check the spelling or try broader words like “kurta”, “dress” or “jeans”.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              {POPULAR_SEARCHES.slice(0, 4).map((term) => (
                <Link
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-neutral-300 px-4 py-2 text-sm capitalize transition hover:border-brand hover:text-brand"
                >
                  {term}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="hidden text-sm text-neutral-400 sm:block">
                Showing best matches first
              </p>
              <label className="ml-auto flex items-center gap-2 text-sm">
                <span className="text-neutral-400">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-brand"
                >
                  <option value="">Relevance</option>
                  <option value="price-asc">Price: Low to High ({formatPrice(Math.min(...sorted.map((p) => p.price)))})</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {sorted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
