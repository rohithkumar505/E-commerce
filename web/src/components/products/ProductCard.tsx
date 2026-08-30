"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import type { Product } from "@/types/product";
import { ProductArt } from "@/components/products/ProductArt";
import { RatingPill } from "@/components/products/StarRating";
import { discountPercent, formatPrice } from "@/lib/products";
import {
  getServerWishlist,
  getWishlist,
  subscribeWishlist,
  toggleWishlist,
} from "@/lib/wishlist-store";

export function WishlistHeart({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const ids = useSyncExternalStore(subscribeWishlist, getWishlist, getServerWishlist);
  const active = ids.includes(productId);

  return (
    <button
      type="button"
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 hover:text-brand ${active ? "text-brand" : "text-neutral-500"} ${className}`}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M12 21C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.1 4.5c1.6 0 3 .8 3.9 2.1.9-1.3 2.3-2.1 3.9-2.1 2.4 0 4.6 1.9 4.6 4.8 0 3.9-3.5 7.2-8.5 11.7z" />
      </svg>
    </button>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const discount = discountPercent(product);
  const primaryColor = product.colors[0];

  return (
    <div className="group">
      <div className="relative overflow-hidden rounded-2xl bg-paper">
        <Link href={`/product/${product.slug}`} className="block aspect-[3/4] transition-transform duration-500 group-hover:scale-[1.04]">
          <ProductArt art={product.art} colorHex={primaryColor.hex} className="h-full w-full object-cover" />
        </Link>
        {discount >= 40 && (
          <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {discount}% off
          </span>
        )}
        {product.isNew && discount < 40 && (
          <span className="absolute left-3 top-3 rounded-md bg-ink px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-paper">
            New
          </span>
        )}
        <WishlistHeart productId={product.id} className="absolute right-3 top-3" />
      </div>
      <div className="mt-3 px-0.5">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/product/${product.slug}`} className="min-w-0">
            <p className="truncate text-sm font-semibold">{product.name}</p>
            <p className="mt-0.5 truncate text-xs text-neutral-400">
              {product.brandLabel} · {product.subcategory}
            </p>
          </Link>
          <RatingPill rating={product.rating} />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-bold">{formatPrice(product.price)}</span>
          <span className="text-xs text-neutral-400 line-through">{formatPrice(product.mrp)}</span>
          <span className="text-xs font-semibold text-emerald-700">{discount}% off</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          {product.colors.map((color) => (
            <span
              key={color.name}
              title={color.name}
              className="h-3.5 w-3.5 rounded-full border border-neutral-300"
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
