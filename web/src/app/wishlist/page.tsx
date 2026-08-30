"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { ProductArt } from "@/components/products/ProductArt";
import { WishlistHeart } from "@/components/products/ProductCard";
import { RatingPill } from "@/components/products/StarRating";
import { discountPercent, formatPrice, variantQty } from "@/lib/products";
import { findByIdIn, useCatalogList } from "@/lib/catalog-store";
import { addToCart } from "@/lib/cart-store";
import { getServerWishlist, getWishlist, subscribeWishlist, toggleWishlist } from "@/lib/wishlist-store";

export default function WishlistPage() {
  const ids = useSyncExternalStore(subscribeWishlist, getWishlist, getServerWishlist);
  const catalog = useCatalogList();
  const products = ids
    .map((id) => findByIdIn(catalog, id))
    .filter((p) => p !== undefined);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 md:px-10">
      <h1 className="font-display text-3xl font-bold">My Wishlist</h1>

      {products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 px-6 py-24 text-center">
          <p className="font-display text-xl font-semibold">Nothing saved yet</p>
          <p className="mt-2 max-w-sm text-sm text-neutral-500">
            Tap the heart on any product to save it here for later.
          </p>
          <Link
            href="/women"
            className="mt-6 rounded-full bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
          >
            Explore Styles
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-neutral-500">
            {products.length} saved {products.length === 1 ? "item" : "items"} — pick a size to
            move straight to your bag.
          </p>
          <div className="mt-8 space-y-4">
            {products.map((product) => (
              <WishlistRow key={product.id} productId={product.id} catalog={catalog} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

function WishlistRow({ productId, catalog }: { productId: string; catalog: ReturnType<typeof useCatalogList> }) {
  const product = findByIdIn(catalog, productId);
  const [size, setSize] = useState<string | null>(null);
  const [colorIdx] = useState(0);
  const [moved, setMoved] = useState(false);

  if (!product) return null;
  const color = product.colors[colorIdx];

  function moveToBag() {
    if (!size) return;
    addToCart({
      productId: product!.id,
      slug: product!.slug,
      name: product!.name,
      price: product!.price,
      size,
      color: color.name,
    });
    toggleWishlist(product!.id);
    setMoved(true);
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 p-4 sm:flex-row sm:items-center">
      <Link href={`/product/${product.slug}`} className="w-24 shrink-0 overflow-hidden rounded-xl bg-paper">
        <ProductArt art={product.art} colorHex={color.hex} className="h-full w-full" />
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/product/${product.slug}`} className="block truncate text-sm font-semibold hover:text-brand">
              {product.name}
            </Link>
            <p className="mt-0.5 truncate text-xs text-neutral-400">{product.brandLabel}</p>
          </div>
          <RatingPill rating={product.rating} reviewCount={product.reviewCount} />
          <WishlistHeart productId={product.id} />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-sm font-bold">{formatPrice(product.price)}</span>
          <span className="text-xs text-neutral-400 line-through">{formatPrice(product.mrp)}</span>
          <span className="text-xs font-semibold text-emerald-700">{discountPercent(product)}% off</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {product.sizes.map((s) => {
            const out = variantQty(product.id, color.name, s) === 0;
            return (
              <button
                key={s}
                disabled={out}
                onClick={() => setSize(s)}
                className={`min-w-9 rounded-md border px-2 py-1 text-xs font-medium transition ${
                  out
                    ? "cursor-not-allowed border-neutral-200 text-neutral-300 line-through"
                    : size === s
                      ? "border-brand bg-brand text-white"
                      : "border-neutral-300 hover:border-ink"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <button
        onClick={moveToBag}
        disabled={!size || moved}
        className="shrink-0 rounded-xl bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-paper transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
      >
        {moved ? "Added ✓" : size ? "Move to Bag" : "Select Size"}
      </button>
    </div>
  );
}
