"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/types/product";
import { ProductArt } from "@/components/products/ProductArt";
import { RatingPill } from "@/components/products/StarRating";
import { WishlistHeart, ProductCard } from "@/components/products/ProductCard";
import {
  discountPercent,
  formatPrice,
  getVariants,
  relatedTo,
  variantQty,
} from "@/lib/products";
import { addToCart } from "@/lib/cart-store";
import { ReviewsSection } from "@/components/products/ReviewsSection";
import { recordView } from "@/lib/recent-store";
import { useCatalogList } from "@/lib/catalog-store";

const SIZE_CHARTS: Record<string, { head: string[]; rows: string[][] }> = {
  men: {
    head: ["Size", "Chest (in)", "Length (in)", "Shoulder (in)"],
    rows: [
      ["XS", "36", "26", "16"],
      ["S", "38", "27", "17"],
      ["M", "40", "28", "18"],
      ["L", "42", "29", "19"],
      ["XL", "44", "30", "20"],
      ["XXL", "46", "31", "21"],
    ],
  },
  women: {
    head: ["Size", "Bust (in)", "Waist (in)", "Hip (in)"],
    rows: [
      ["XS", "32", "26", "35"],
      ["S", "34", "28", "37"],
      ["M", "36", "30", "39"],
      ["L", "38", "32", "41"],
      ["XL", "40", "34", "43"],
      ["XXL", "42", "36", "45"],
    ],
  },
  kids: {
    head: ["Size", "Age", "Chest (in)", "Length (in)"],
    rows: [
      ["2Y", "1–2 yrs", "21", "15"],
      ["4Y", "3–4 yrs", "23", "17"],
      ["6Y", "5–6 yrs", "25", "19"],
      ["8Y", "7–8 yrs", "27", "21"],
      ["10Y", "9–10 yrs", "29", "23"],
      ["12Y", "11–12 yrs", "31", "25"],
      ["14Y", "13–14 yrs", "33", "27"],
    ],
  },
};

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const [colorIdx, setColorIdx] = useState(0);
  const [view, setView] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [pincode, setPincode] = useState("");
  const [eta, setEta] = useState<string | null>(null);

  const color = product.colors[colorIdx];
  const variants = useMemo(() => getVariants(product), [product]);
  const qtyForSelected = size
    ? variants.find((v) => v.color === color.name && v.size === size)?.qty ?? 0
    : -1;
  const soldOutSizes = new Set(
    variants.filter((v) => v.color === color.name && v.qty === 0).map((v) => v.size)
  );
  const lowStock = qtyForSelected > 0 && qtyForSelected <= 2;
  const discount = discountPercent(product);
  const catalog = useCatalogList();
  const related = relatedTo(product, 4, catalog);

  useEffect(() => {
    recordView(product.id);
  }, [product.id]);

  const bundle = useMemo(() => {
    const others = catalog.filter(
      (p) => p.gender === product.gender && p.id !== product.id && p.subcategory !== product.subcategory
    ).sort((a, b) => b.rating - a.rating);
    const first = others[0];
    const second = others.find(
      (p) => p.id !== first?.id && p.subcategory !== first?.subcategory
    );
    return [product, first, second].filter((p): p is Product => Boolean(p));
  }, [product, catalog]);

  const bundleTotal = bundle.reduce((s, p) => s + p.price, 0);

  function addBundle() {
    for (const item of bundle) {
      const sizes = item.sizes;
      const size =
        sizes.includes("M") && variantQty(item.id, item.colors[0].name, "M") > 0
          ? "M"
          : (sizes.find((s) => variantQty(item.id, item.colors[0].name, s) > 0) ?? sizes[0]);
      addToCart({
        productId: item.id,
        slug: item.slug,
        name: item.name,
        price: item.price,
        size,
        color: item.colors[0].name,
      });
    }
    router.push("/cart");
  }

  function onAdd(buyNow = false) {
    if (!size) {
      setSizeError(true);
      return;
    }
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      size,
      color: color.name,
    });
    if (buyNow) router.push("/cart");
    else alert(`Added to bag — ${product.name} (${color.name}, ${size}). Open the bag icon to view.`);
  }

  function checkPincode() {
    if (!/^\d{6}$/.test(pincode)) {
      setEta("Enter a valid 6-digit pincode.");
      return;
    }
    const days = 2 + (Number(pincode.slice(-1)) % 4);
    const date = new Date(Date.now() + days * 86400000);
    setEta(
      `Delivery by ${date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · Free shipping over ₹999 · COD available`
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-10">
      <nav className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
        <Link href="/" className="hover:text-brand">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/${product.gender}`} className="capitalize hover:text-brand">{product.gender}</Link>
        <span className="mx-2">/</span>
        <span className="normal-case text-neutral-600">{product.subcategory}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="flex gap-4">
          <div className="hidden w-20 shrink-0 flex-col gap-3 sm:flex">
            {[0, 1, 2].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-label={`View ${v + 1}`}
                className={`aspect-[3/4] overflow-hidden rounded-xl border transition ${
                  view === v ? "border-brand" : "border-neutral-200 hover:border-neutral-400"
                }`}
              >
                <ProductArt
                  art={product.art}
                  colorHex={color.hex}
                  className={`h-full w-full ${v === 1 ? "-scale-x-100" : ""} ${v === 2 ? "scale-125" : ""}`}
                />
              </button>
            ))}
          </div>
          <div className="relative flex-1 overflow-hidden rounded-3xl bg-paper">
            <ProductArt
              art={product.art}
              colorHex={color.hex}
              className={`h-full w-full transition-transform duration-500 ${
                view === 1 ? "-scale-x-100" : view === 2 ? "scale-[1.18]" : ""
              }`}
            />
            <span className="absolute left-4 top-4 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white">
              {discount}% OFF
            </span>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">{product.brandLabel}</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold leading-tight md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            <RatingPill rating={product.rating} reviewCount={product.reviewCount} />
            <span className="text-xs text-neutral-400">{product.reviewCount.toLocaleString("en-IN")} verified ratings</span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3 border-y border-neutral-100 py-4">
            <span className="font-display text-3xl font-bold">{formatPrice(product.price)}</span>
            <span className="text-lg text-neutral-400 line-through">{formatPrice(product.mrp)}</span>
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-sm font-semibold text-emerald-700">
              {discount}% off
            </span>
            <span className="w-full text-[11px] uppercase tracking-wider text-neutral-400">
              Inclusive of all taxes
            </span>
          </div>

          <div className="mt-6">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-neutral-800">
              Colour: <span className="font-medium normal-case text-neutral-500">{color.name}</span>
            </p>
            <div className="flex gap-3">
              {product.colors.map((c, i) => (
                <button
                  key={c.name}
                  title={c.name}
                  onClick={() => setColorIdx(i)}
                  aria-label={`Colour ${c.name}`}
                  aria-pressed={i === colorIdx}
                  className={`h-9 w-9 rounded-full transition ${
                    i === colorIdx ? "ring-2 ring-brand ring-offset-2" : "ring-1 ring-neutral-300 hover:ring-neutral-400"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-800">Select Size</p>
              <button
                onClick={() => setShowChart(true)}
                className="text-xs font-semibold text-brand underline underline-offset-2"
              >
                Size Chart
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map((s) => {
                const out = soldOutSizes.has(s);
                return (
                  <button
                    key={s}
                    disabled={out}
                    onClick={() => {
                      setSize(s);
                      setSizeError(false);
                    }}
                    className={`min-w-12 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                      out
                        ? "cursor-not-allowed border-neutral-200 text-neutral-300 line-through decoration-red-400/70"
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
            {sizeError && !size && (
              <p className="mt-2 text-xs font-medium text-red-600">Please select a size to continue.</p>
            )}
            {lowStock && (
              <p className="mt-2 text-xs font-semibold text-orange-600">
                Hurry! Only {qtyForSelected} left in {color.name}, {size}.
              </p>
            )}
          </div>

          <div className="mt-7 flex gap-3">
            <button
              onClick={() => onAdd(false)}
              className="flex-1 rounded-xl bg-ink py-4 text-xs font-bold uppercase tracking-[0.16em] text-paper transition hover:bg-neutral-700"
            >
              Add to Bag
            </button>
            <button
              onClick={() => onAdd(true)}
              className="flex-1 rounded-xl bg-brand py-4 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark"
            >
              Buy Now
            </button>
            <WishlistHeart productId={product.id} className="!h-auto w-14 self-stretch rounded-xl border border-neutral-300 shadow-none hover:border-brand" />
          </div>

          <div className="mt-6 rounded-xl border border-neutral-200 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neutral-800">
              Delivery Options
            </p>
            <div className="flex gap-2">
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter pincode"
                inputMode="numeric"
                className="w-40 rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-brand"
              />
              <button
                onClick={checkPincode}
                className="rounded-lg border border-brand px-4 text-xs font-semibold uppercase tracking-wider text-brand transition hover:bg-brand hover:text-white"
              >
                Check
              </button>
            </div>
            {eta && <p className="mt-2.5 text-xs leading-relaxed text-emerald-700">{eta}</p>}
          </div>

          <div className="mt-6 divide-y divide-neutral-100 rounded-xl border border-neutral-200">
            <Accordion title="Product Description" open>
              <p className="text-sm leading-relaxed text-neutral-600">{product.description}</p>
              <ul className="mt-3 space-y-1.5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-neutral-600">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" />
                    {h}
                  </li>
                ))}
              </ul>
            </Accordion>
            <Accordion title="Fabric, Fit & Care">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                <dt className="text-neutral-400">Fabric</dt><dd>{product.fabric}</dd>
                <dt className="text-neutral-400">Fit</dt><dd>{product.fit}</dd>
                <dt className="text-neutral-400">Pattern</dt><dd>{product.pattern}</dd>
                <dt className="text-neutral-400">Occasion</dt><dd>{product.occasion.join(", ")}</dd>
                <dt className="text-neutral-400">Care</dt><dd>Machine wash cold, dry in shade</dd>
              </dl>
            </Accordion>
            <Accordion title="Shipping & Returns">
              <ul className="space-y-2 text-sm leading-relaxed text-neutral-600">
                <li>✓ Free shipping on orders above ₹999</li>
                <li>✓ <strong className="font-semibold text-ink">Easy 14-day returns</strong> — no questions asked, doorstep pickup</li>
                <li>✓ Full refund to original payment method within 5–7 working days of pickup</li>
                <li>✓ COD available across 24,000+ pincodes</li>
              </ul>
            </Accordion>
          </div>
        </div>
      </div>

      <section className="mt-16 rounded-3xl border border-neutral-200 bg-paper p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">
              Complete the Look
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold">
              Frequently bought together
            </h2>
          </div>
          <button
            onClick={addBundle}
            className="rounded-full bg-brand px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark"
          >
            Add all · {formatPrice(bundleTotal)}
          </button>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-5">
          {bundle.map((item) => (
            <Link key={item.id} href={`/product/${item.slug}`} className="group flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-neutral-200/70 transition hover:ring-brand">
              <span className="w-14 shrink-0 overflow-hidden rounded-lg bg-paper sm:w-16">
                <ProductArt art={item.art} colorHex={item.colors[0].hex} className="h-full w-full" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold group-hover:text-brand">{item.name}</span>
                <span className="mt-0.5 block text-xs font-bold">{formatPrice(item.price)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <ReviewsSection product={product} />

      <section className="mt-20">
        <h2 className="font-display text-2xl font-bold md:text-3xl">You may also like</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {related.map((r) => (
            <ProductCard key={r.id} product={r} />
          ))}
        </div>
      </section>

      {showChart && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <button
            aria-label="Close size chart"
            onClick={() => setShowChart(false)}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-rise">
            <div className="flex items-center justify-between">
              <p className="font-display text-xl font-bold">Size Chart</p>
              <button onClick={() => setShowChart(false)} className="text-2xl leading-none text-neutral-400 hover:text-ink" aria-label="Close">
                ×
              </button>
            </div>
            <table className="mt-4 w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-400">
                  {SIZE_CHARTS[product.gender].head.map((h) => (
                    <th key={h} className="py-2 pr-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_CHARTS[product.gender].rows
                  .filter((row) => product.sizes.includes(row[0]))
                  .map((row) => (
                    <tr key={row[0]} className="border-b border-neutral-50 last:border-none">
                      {row.map((cell) => (
                        <td key={cell} className="py-2 pr-3 text-neutral-600">{cell}</td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-neutral-400">
              Measurements are approximate. For a relaxed fit, go one size up.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

function Accordion({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group px-4 py-1">
      <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-xs font-bold uppercase tracking-wider text-neutral-800 [&::-webkit-details-marker]:none">
        {title}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="transition-transform duration-300 group-open:rotate-180">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
