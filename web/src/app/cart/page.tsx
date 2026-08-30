"use client";

import { useSyncExternalStore, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProductArt } from "@/components/products/ProductArt";
import { formatPrice, variantQty } from "@/lib/products";
import { findByIdIn, useCatalogList } from "@/lib/catalog-store";
import {
  applyCouponStore,
  cartCount,
  getAppliedCouponCode,
  getCart,
  getSaved,
  getServerCart,
  moveSavedToBag,
  removeFromCart,
  removeCouponStore,
  removeSaved,
  saveForLater,
  setQty,
  subscribeCart,
} from "@/lib/cart-store";
import {
  couponDiscount,
  FREE_SHIP_THRESHOLD,
  shippingFor,
  validateCoupon,
} from "@/lib/coupons";

function deliveryDate(): string {
  return new Date(Date.now() + 4 * 86400000).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function CartPage() {
  const router = useRouter();
  const items = useSyncExternalStore(subscribeCart, getCart, getServerCart);
  const saved = useSyncExternalStore(subscribeCart, getSaved, getServerCart);
  const appliedCode = useSyncExternalStore(
    subscribeCart,
    getAppliedCouponCode,
    () => ""
  );

  const [couponInput, setCouponInput] = useState("");
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const catalog = useCatalogList();

  const liveItems = items.filter((i) => variantQty(i.productId, i.color, i.size) > 0);
  const deadItems = items.filter((i) => !liveItems.includes(i));

  const bagTotal = liveItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const mrpTotal = liveItems.reduce((sum, i) => {
    const p = findByIdIn(catalog, i.productId);
    return sum + (p?.mrp ?? i.price) * i.qty;
  }, 0);
  const productDiscount = mrpTotal - bagTotal;

  const appliedResult = appliedCode ? validateCoupon(appliedCode, bagTotal) : null;
  const couponOk = appliedResult?.ok ? appliedResult.coupon : undefined;
  const extraDiscount = couponOk ? couponDiscount(couponOk, bagTotal) : 0;
  const shipping = shippingFor(bagTotal - extraDiscount, couponOk);
  const total = Math.max(bagTotal - extraDiscount, 0) + shipping;
  const count = cartCount(items);

  const remaining = FREE_SHIP_THRESHOLD - bagTotal;
  const progress = Math.min((bagTotal / FREE_SHIP_THRESHOLD) * 100, 100);

  function onApply(codeInput: string) {
    const result = validateCoupon(codeInput, bagTotal);
    if (!result.ok) {
      setCouponMsg({ ok: false, text: result.message });
      return;
    }
    applyCouponStore(result.coupon.code);
    setCouponMsg({
      ok: true,
      text: `${result.coupon.code} applied — ${result.coupon.label}.`,
    });
    setCouponInput("");
  }

  function changeQty(item: (typeof items)[number], qty: number) {
    const cap = variantQty(item.productId, item.color, item.size);
    setQty(item.productId, item.size, item.color, Math.min(qty, cap));
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
      <h1 className="font-display text-3xl font-bold">
        Shopping Bag{" "}
        {count > 0 && <span className="text-lg font-normal text-neutral-400">({count})</span>}
      </h1>

      {items.length === 0 && saved.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 px-6 py-24 text-center">
          <p className="font-display text-xl font-semibold">Your bag is empty</p>
          <p className="mt-2 max-w-sm text-sm text-neutral-500">
            Ethnic sets, denim, dresses — they&apos;re all waiting. Start with what&apos;s new.
          </p>
          <Link
            href="/women"
            className="mt-6 rounded-full bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <section className="space-y-4">
            {bagTotal > 0 && (
              <div className="rounded-2xl border border-neutral-200 bg-paper p-4">
                {remaining > 0 ? (
                  <p className="text-sm">
                    Add <strong className="text-brand">{formatPrice(remaining)}</strong> more to
                    unlock <strong>FREE shipping</strong>
                  </p>
                ) : (
                  <p className="text-sm font-medium text-emerald-700">
                    🎉 You&apos;ve unlocked FREE shipping!
                  </p>
                )}
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-neutral-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-gold transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {deadItems.map((item) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 opacity-70">
                <div className="w-20 shrink-0 overflow-hidden rounded-xl bg-paper sm:w-24">
                  {findByIdIn(catalog, item.productId) && (
                    <ProductArt
                      art={findByIdIn(catalog, item.productId)!.art}
                      colorHex={findByIdIn(catalog, item.productId)!.colors.find((c) => c.name === item.color)?.hex ?? "#d8cbb0"}
                      className="h-full w-full grayscale"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-neutral-500">{item.name}</p>
                  <p className="mt-1 inline-block rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-red-600">
                    Out of stock
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Size: {item.size} · Colour: {item.color}
                  </p>
                  <div className="mt-3 flex gap-3 text-xs font-semibold">
                    <button
                      onClick={() => saveForLater(item)}
                      className="uppercase tracking-wider text-brand hover:underline"
                    >
                      Save for later
                    </button>
                    <button
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                      className="uppercase tracking-wider text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {liveItems.map((item) => {
              const product = findByIdIn(catalog, item.productId);
              const cap = variantQty(item.productId, item.color, item.size);
              return (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 rounded-2xl border border-neutral-200 p-4">
                  <Link
                    href={`/product/${item.slug}`}
                    className="w-20 shrink-0 overflow-hidden rounded-xl bg-paper sm:w-24"
                  >
                    {product && (
                      <ProductArt
                        art={product.art}
                        colorHex={product.colors.find((c) => c.name === item.color)?.hex ?? "#d8cbb0"}
                        className="h-full w-full"
                      />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <Link href={`/product/${item.slug}`} className="truncate text-sm font-semibold hover:text-brand">
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeFromCart(item.productId, item.size, item.color)}
                        aria-label="Remove item"
                        className="text-lg leading-none text-neutral-300 transition hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                    <p className="mt-1 text-xs capitalize text-neutral-400">
                      Size: {item.size} · Colour: {item.color}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-lg border border-neutral-300">
                        <button
                          onClick={() => changeQty(item, item.qty - 1)}
                          className="px-3 py-1.5 text-sm hover:text-brand"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-8 text-center text-sm font-medium">{item.qty}</span>
                        <button
                          onClick={() => changeQty(item, item.qty + 1)}
                          disabled={item.qty >= cap}
                          className="px-3 py-1.5 text-sm hover:text-brand disabled:text-neutral-300"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm font-bold">{formatPrice(item.price * item.qty)}</p>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs">
                      {item.qty >= cap && cap > 0 && (
                        <span className="font-medium text-orange-600">Only {cap} in stock</span>
                      )}
                      <button
                        onClick={() => saveForLater(item)}
                        className="font-semibold uppercase tracking-wider text-neutral-400 transition hover:text-brand"
                      >
                        Save for later
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {saved.length > 0 && (
              <div className="pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">
                  Saved for later ({saved.length})
                </p>
                <div className="space-y-3">
                  {saved.map((item) => (
                    <div key={`saved-${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-4 rounded-xl border border-dashed border-neutral-300 p-3">
                      <div className="w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
                        {findByIdIn(catalog, item.productId) && (
                          <ProductArt
                            art={findByIdIn(catalog, item.productId)!.art}
                            colorHex={findByIdIn(catalog, item.productId)!.colors.find((c) => c.name === item.color)?.hex ?? "#d8cbb0"}
                            className="h-full w-full"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{item.name}</p>
                        <p className="text-xs capitalize text-neutral-400">
                          {formatPrice(item.price)} · {item.size} · {item.color}
                        </p>
                      </div>
                      <button
                        onClick={() => moveSavedToBag(item.productId, item.size, item.color)}
                        className="rounded-lg border border-brand px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-brand transition hover:bg-brand hover:text-white"
                      >
                        Move to bag
                      </button>
                      <button
                        onClick={() => removeSaved(item.productId, item.size, item.color)}
                        aria-label="Remove saved item"
                        className="text-lg leading-none text-neutral-300 hover:text-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <aside className="lg:sticky lg:top-36 lg:self-start">
            <div className="rounded-2xl border border-neutral-200 p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">
                Price Details ({count} {count === 1 ? "item" : "items"})
              </p>
              <dl className="mt-4 space-y-2.5 text-sm">
                <Row label="Total MRP" value={formatPrice(mrpTotal)} />
                {productDiscount > 0 && (
                  <Row label="Velvora discount" value={`− ${formatPrice(productDiscount)}`} green />
                )}
                {extraDiscount > 0 && (
                  <Row label={`Coupon (${appliedCode})`} value={`− ${formatPrice(extraDiscount)}`} green />
                )}
                <Row
                  label="Shipping"
                  value={shipping === 0 ? "FREE" : formatPrice(shipping)}
                  green={shipping === 0}
                />
                <div className="border-t border-neutral-100 pt-3">
                  <Row label="Total payable" value={formatPrice(total)} bold />
                </div>
              </dl>

              <div className="mt-5">
                {!showCouponBox ? (
                  <button
                    onClick={() => setShowCouponBox(true)}
                    aria-expanded={showCouponBox}
                    className="w-full rounded-lg border border-dashed border-neutral-300 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-neutral-500 transition hover:border-brand hover:text-brand"
                  >
                    Have a promo code?
                  </button>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter code"
                        autoCapitalize="characters"
                        autoComplete="off"
                        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-mono uppercase outline-none focus:border-brand"
                      />
                      <button
                        onClick={() => onApply(couponInput)}
                        className="shrink-0 rounded-lg bg-ink px-4 text-xs font-semibold uppercase tracking-wider text-white hover:bg-neutral-700"
                      >
                        Apply
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {["WELCOME10", "FLAT200", "FREESHIP", "VELVET15"].map((code) => (
                        <button
                          key={code}
                          onClick={() => setCouponInput(code)}
                          className="rounded border border-neutral-200 px-2 py-0.5 font-mono text-[11px] text-neutral-500 transition hover:border-brand hover:text-brand"
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {couponMsg && (
                  <p className={`mt-2 text-xs leading-relaxed ${couponMsg.ok ? "text-emerald-700" : "text-red-600"}`}>
                    {couponMsg.text}
                  </p>
                )}
                {couponOk && (
                  <div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                    <span className="font-mono text-xs font-semibold text-emerald-700">{appliedCode}</span>
                    <button
                      onClick={() => {
                        removeCouponStore();
                        setCouponMsg(null);
                      }}
                      className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  if (liveItems.length === 0) return;
                  router.push("/checkout");
                }}
                disabled={liveItems.length === 0}
                className="mt-5 w-full rounded-xl bg-brand py-4 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                Proceed to Checkout
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-neutral-400">
                Arrives by <strong className="text-neutral-500">{deliveryDate()}</strong> · Easy
                14-day returns · COD available
              </p>
              {bagTotal > 0 && (
                <p className="mt-2 rounded-lg bg-gold/10 py-2 text-center text-[11px] font-semibold text-[#8a6414]">
                  🪙 You&apos;ll earn {Math.floor(total / 100)} Velvora Coins on this order
                </p>
              )}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

function Row({
  label,
  value,
  bold = false,
  green = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
  green?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-semibold" : "text-neutral-500"}>{label}</dt>
      <dd className={`${bold ? "font-display text-lg font-bold" : "font-medium"} ${green ? "text-emerald-700" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
