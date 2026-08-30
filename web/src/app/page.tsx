import Link from "next/link";
import { BRAND_NAME } from "@/lib/constants";
import { ProductCard } from "@/components/products/ProductCard";
import { RecentStrip } from "@/components/products/RecentStrip";
import { newArrivals, PRODUCTS } from "@/lib/products";

const TILES = [
  { label: "Women", href: "/women", grad: "from-[#571227] via-brand to-[#c05c82]", note: "Sarees · Dresses · Co-ords" },
  { label: "Men", href: "/men", grad: "from-ink via-[#3a2a33] to-[#7a1f3d]", note: "Kurta Sets · Denims · Tees" },
  { label: "Kids", href: "/kids", grad: "from-[#6d4318] via-gold to-[#e0b25f]", note: "Playful fits · Ages 0–14" },
];

const STATS = [
  { value: "500+", label: "New styles every week" },
  { value: "4.8★", label: "Average shopper rating" },
  { value: "30k+", label: "Happy members" },
];

export default function HomePage() {
  const fresh = newArrivals(8);
  const trending = [...PRODUCTS]
    .sort(
      (a, b) =>
        b.rating * Math.log10(b.reviewCount + 10) - a.rating * Math.log10(a.reviewCount + 10)
    )
    .slice(0, 4);
  return (
    <main>
      <section className="relative overflow-hidden bg-paper">
        <p
          aria-hidden
          className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[19vw] font-bold leading-none text-brand/[0.05]"
        >
          VELOVORA
        </p>

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-20 pt-16 text-center md:px-10 md:pb-28 md:pt-24">
          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-brand/25 bg-white px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            New Season · 2026
          </p>

          <h1 className="text-balance animate-rise animate-rise-1 mt-7 max-w-4xl font-display text-5xl font-bold leading-[1.08] md:text-7xl">
            Ethnic to western —{" "}
            <em className="italic text-brand">wear your story.</em>
          </h1>

          <p className="animate-rise animate-rise-2 mt-6 max-w-xl text-balance text-sm leading-relaxed text-neutral-500 md:text-base">
            {BRAND_NAME} places kurtas and sarees right beside dresses and denims.
            Considered fabrics, honest prices, fresh clothing drops every week for
            men, women and kids.
          </p>

          <div className="animate-rise animate-rise-3 mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/women"
              className="rounded-full bg-brand px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-lg shadow-brand/30 transition hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/30"
            >
              Shop Women
            </Link>
            <Link
              href="/men"
              className="rounded-full bg-ink px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-paper transition hover:-translate-y-0.5 hover:bg-neutral-700"
            >
              Shop Men
            </Link>
            <Link
              href="#sale"
              className="rounded-full border border-red-600/40 bg-white/60 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-red-600 backdrop-blur transition hover:-translate-y-0.5 hover:bg-red-50"
            >
              End of Season Sale
            </Link>
          </div>

          <div className="mt-16 grid w-full max-w-2xl grid-cols-3 divide-x divide-neutral-200 rounded-2xl border border-neutral-200/80 bg-white py-6 shadow-sm">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-2">
                <p className="font-display text-2xl font-bold text-ink md:text-3xl">{stat.value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-neutral-400 md:text-[11px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sale" className="bg-gradient-to-r from-brand-dark via-brand to-brand-dark py-3.5 text-center text-xs font-semibold uppercase tracking-[0.24em] text-white">
        Flat 30–60% OFF · End of Season Sale · Live Now
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-20 md:px-10 md:pt-24">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Categories</p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Find your fit</h2>
          </div>
          <Link href="/account" className="hidden shrink-0 text-xs font-semibold uppercase tracking-wider text-brand hover:underline sm:block">
            View all →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {TILES.map((tile) => (
            <Link
              key={tile.label}
              href={tile.href}
              className={`group relative flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br ${tile.grad} p-7 transition duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-neutral-900/20`}
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/15 transition-transform duration-700 group-hover:scale-150" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10 transition-transform duration-700 group-hover:translate-x-6" />
              <p className="font-display text-4xl font-bold text-white">{tile.label}</p>
              <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white/75">
                {tile.note}
              </p>
              <span className="mt-5 inline-flex w-max items-center gap-2 border-b border-white/40 pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                Shop now
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-20 md:px-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Community Favourites</p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Trending Now</h2>
          </div>
          <p className="hidden max-w-xs text-right text-xs leading-relaxed text-neutral-400 sm:block">
            What thousands of shoppers are adding to bags this week.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {trending.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="border-t border-neutral-100 bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-20 md:px-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand">Just In</p>
              <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">New Arrivals</h2>
            </div>
            <p className="hidden max-w-xs text-right text-xs leading-relaxed text-neutral-400 sm:block">
              Fresh ethnic & western drops land every Friday, 7 PM.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {fresh.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <RecentStrip />
    </main>
  );
}
