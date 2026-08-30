"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ProductArt } from "@/components/products/ProductArt";
import { formatPrice } from "@/lib/products";
import { useCatalogList } from "@/lib/catalog-store";
import {
  normalize,
  POPULAR_SEARCHES,
  scoreProduct,
  suggestBrands,
  suggestCategories,
} from "@/lib/search";

interface Row {
  key: string;
  kind: "product" | "category" | "brand" | "popular";
  label: string;
  sub?: string;
  price?: string;
  hex?: string;
  art?: import("@/types/product").ArtType;
  href: string;
}

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const catalog = useCatalogList();

  const rows = useMemo<Row[]>(() => {
    if (!normalize(q)) {
      return POPULAR_SEARCHES.map((term) => ({
        key: `pop-${term}`,
        kind: "popular" as const,
        label: term,
        href: `/search?q=${encodeURIComponent(term)}`,
      }));
    }
    const products = catalog
      .map((p) => ({ p, s: scoreProduct(p, q) }))
      .filter(({ s }) => s > 0)
      .sort((a, b) => b.s - a.s || b.p.rating - a.p.rating)
      .slice(0, 5)
      .map(({ p }) => ({
        key: `p-${p.id}`,
        kind: "product" as const,
        label: p.name,
        sub: p.subcategory,
        price: formatPrice(p.price),
        hex: p.colors[0].hex,
        art: p.art,
        href: `/product/${p.slug}`,
      }));
    const categories = suggestCategories(q).map((c) => ({
      key: `c-${c.label}`,
      kind: "category" as const,
      label: c.label,
      href: c.href,
    }));
    const brands = suggestBrands(q, catalog).map((b) => ({
      key: `b-${b}`,
      kind: "brand" as const,
      label: b,
      href: `/search?q=${encodeURIComponent(b)}`,
    }));
    if (products.length + categories.length + brands.length === 0)
      return [
        {
          key: "all",
          kind: "category",
          label: `Search for “${q}”`,
          href: `/search?q=${encodeURIComponent(q)}`,
        },
      ];
    return [...products, ...categories, ...brands];
  }, [q, catalog]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function go(row: Row | undefined) {
    if (!row) {
      if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      return;
    }
    setOpen(false);
    setQ("");
    router.push(row.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHi((h) => Math.min(h + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHi((h) => Math.max(h - 1, -1));
    } else if (e.key === "Enter") {
      go(hi >= 0 ? rows[hi] : undefined);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={wrapRef} className="relative hidden w-full max-w-xl items-center md:flex lg:ml-14">
      <form
        className="flex w-full items-center"
        onSubmit={(e) => {
          e.preventDefault();
          go(undefined);
        }}
      >
        <div className="flex w-full items-center rounded-full border border-neutral-300 bg-neutral-50 pr-1.5 transition focus-within:border-brand focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/10">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
              setHi(-1);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            type="search"
            placeholder="Search kurtas, dresses, jeans and more"
            aria-label="Search products"
            autoComplete="off"
            className="w-full bg-transparent px-4 py-2.5 text-sm outline-none placeholder:text-neutral-400"
          />
          <button type="submit" aria-label="Search" className="rounded-full p-2.5 text-neutral-500 transition hover:bg-paper hover:text-brand">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
        </div>
      </form>

      {open && rows.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-[60] mt-2 overflow-hidden rounded-xl border border-neutral-100 bg-white shadow-2xl shadow-neutral-900/10 animate-rise">
          {!normalize(q) && (
            <p className="border-b border-neutral-100 px-4 pb-2 pt-3 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Trending searches
            </p>
          )}
          <ul className="max-h-96 overflow-y-auto py-1.5">
            {rows.map((row, i) => (
              <li key={row.key}>
                <button
                  onMouseEnter={() => setHi(i)}
                  onClick={() => go(row)}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left transition ${
                    hi === i ? "bg-paper" : ""
                  }`}
                >
                  {row.kind === "product" && row.hex && row.art && (
                    <span className="w-9 shrink-0 overflow-hidden rounded-md bg-paper">
                      <ProductArt art={row.art} colorHex={row.hex} className="h-full w-full" />
                    </span>
                  )}
                  {row.kind !== "product" && (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-paper text-sm text-neutral-400">
                      {row.kind === "popular" ? "🔍" : row.kind === "brand" ? "🏷" : "☰"}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm ${row.kind === "popular" ? "text-neutral-600" : ""}`}>
                      {row.kind === "popular" && (
                        <span className="mr-2 font-mono text-xs text-neutral-300">↗</span>
                      )}
                      {row.label}
                    </span>
                    {(row.sub || row.price) && (
                      <span className="block truncate text-[11px] capitalize text-neutral-400">
                        {row.sub}
                        {row.sub && row.price ? " · " : ""}
                        {row.price}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
