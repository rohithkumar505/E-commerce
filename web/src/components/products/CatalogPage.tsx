"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Product } from "@/types/product";
import { ProductCard } from "@/components/products/ProductCard";
import { discountPercent } from "@/lib/products";
import { useCatalogList } from "@/lib/catalog-store";

interface Props {
  gender: Product["gender"];
  title: string;
  intro: string;
}

interface SelectedFilters {
  sub: string[];
  size: string[];
  color: string[];
  occ: string[];
  price: string[];
  rating: string;
  disc: string;
  sort: string;
}

const PRICE_BUCKETS = [
  { key: "0-999", label: "Under ₹999", test: (price: number) => price <= 999 },
  { key: "1000-1999", label: "₹1,000 – ₹1,999", test: (price: number) => price >= 1000 && price <= 1999 },
  { key: "2000-3999", label: "₹2,000 – ₹3,999", test: (price: number) => price >= 2000 && price <= 3999 },
  { key: "4000+", label: "₹4,000 & above", test: (price: number) => price >= 4000 },
];

const SORTS = [
  { key: "", label: "Recommended" },
  { key: "newest", label: "What's New" },
  { key: "price-asc", label: "Price: Low to High" },
  { key: "price-desc", label: "Price: High to Low" },
  { key: "rating", label: "Customer Rating" },
  { key: "discount", label: "Better Discount" },
];

type FilterKey = Exclude<keyof SelectedFilters, "sort">;

const PREDICATES: Record<FilterKey, (f: SelectedFilters, p: Product) => boolean> = {
  sub: (f, p) => !f.sub.length || f.sub.includes(p.subcategory),
  size: (f, p) => !f.size.length || p.sizes.some((s) => f.size.includes(s)),
  color: (f, p) => !f.color.length || p.colors.some((c) => f.color.includes(c.name)),
  occ: (f, p) => !f.occ.length || p.occasion.some((o) => f.occ.includes(o)),
  price: (f, p) =>
    !f.price.length || PRICE_BUCKETS.some((b) => f.price.includes(b.key) && b.test(p.price)),
  rating: (f, p) => !f.rating || p.rating >= Number(f.rating),
  disc: (f, p) => !f.disc || discountPercent(p) >= Number(f.disc),
};

function parseList(params: URLSearchParams, key: string): string[] {
  const v = params.get(key);
  return v ? v.split(",").filter(Boolean) : [];
}

export function CatalogPage({ gender, title, intro }: Props) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const catalog = useCatalogList();
  const products = useMemo(() => catalog.filter((p) => p.gender === gender), [catalog, gender]);

  const facets = useMemo(
    () => ({
      subs: [...new Set(products.map((p) => p.subcategory))],
      sizes: [...new Set(products.flatMap((p) => p.sizes))],
      colors: [
        ...new Map(products.flatMap((p) => p.colors).map((c) => [c.name, c.hex])).entries(),
      ] as [string, string][],
      occasions: [...new Set(products.flatMap((p) => p.occasion))],
    }),
    [products]
  );

  const selected: SelectedFilters = {
    sub: parseList(params, "sub"),
    size: parseList(params, "size"),
    color: parseList(params, "color"),
    occ: parseList(params, "occ"),
    price: parseList(params, "price"),
    rating: params.get("rating") ?? "",
    disc: params.get("disc") ?? "",
    sort: params.get("sort") ?? "",
  };

  const activeCount =
    selected.sub.length +
    selected.size.length +
    selected.color.length +
    selected.occ.length +
    selected.price.length +
    (selected.rating ? 1 : 0) +
    (selected.disc ? 1 : 0);

  function update(key: keyof SelectedFilters, values: string[]) {
    const next = new URLSearchParams(params.toString());
    if (values.length === 0) next.delete(key);
    else next.set(key, values.join(","));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function toggle(key: FilterKey | "rating" | "disc", value: string) {
    if (key === "rating" || key === "disc") {
      update(key, selected[key] === value ? [] : [value]);
      return;
    }
    const current = selected[key];
    update(key, current.includes(value) ? current.filter((v) => v !== value) : [...current, value]);
  }

  function passesOthers(dim: FilterKey, p: Product): boolean {
    return (Object.keys(PREDICATES) as FilterKey[])
      .filter((k) => k !== dim)
      .every((k) => PREDICATES[k](selected, p));
  }

  const filtered = (() => {
    let out = products.filter((p) =>
      (Object.keys(PREDICATES) as FilterKey[]).every((k) => PREDICATES[k](selected, p))
    );
    switch (selected.sort) {
      case "newest":
        out = [...out].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
        break;
      case "price-asc":
        out = [...out].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        out = [...out].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        out = [...out].sort((a, b) => b.rating - a.rating);
        break;
      case "discount":
        out = [...out].sort((a, b) => discountPercent(b) - discountPercent(a));
        break;
      default:
        out = [...out].sort(
          (a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false) || b.rating - a.rating
        );
    }
    return out;
  })();

  const chips: { label: string; clear: () => void }[] = [
    ...selected.sub.map((v) => ({ label: v, clear: () => toggle("sub", v) })),
    ...selected.size.map((v) => ({ label: `Size ${v}`, clear: () => toggle("size", v) })),
    ...selected.color.map((v) => ({ label: v, clear: () => toggle("color", v) })),
    ...selected.occ.map((v) => ({ label: v, clear: () => toggle("occ", v) })),
    ...selected.price.map((k) => ({
      label: PRICE_BUCKETS.find((b) => b.key === k)?.label ?? k,
      clear: () => toggle("price", k),
    })),
    ...(selected.rating
      ? [{ label: `${selected.rating}★ & above`, clear: () => toggle("rating", selected.rating) }]
      : []),
    ...(selected.disc
      ? [{ label: `${selected.disc}%+ off`, clear: () => toggle("disc", selected.disc) }]
      : []),
  ];

  const filterSections = (
    <FilterSections
      facets={facets}
      selected={selected}
      products={products}
      passesOthers={passesOthers}
      onToggle={toggle}
    />
  );

  return (
    <main className="pb-24 lg:pb-16">
      <div className="border-b border-neutral-100 bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-10">
          <nav className="text-[11px] uppercase tracking-[0.18em] text-neutral-400">
            <Link href="/" className="hover:text-brand">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-neutral-600">{title}</span>
          </nav>
          <h1 className="mt-3 font-display text-4xl font-bold">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">{intro}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-10">
        <div className="sticky top-[104px] z-30 -mx-4 flex items-center justify-between gap-3 border-b border-neutral-100 bg-white/95 px-4 py-3 backdrop-blur md:-mx-10 md:px-10">
          <p className="text-sm text-neutral-500">
            <span className="font-semibold text-ink">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "item" : "items"}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-neutral-400 sm:inline">Sort by</span>
            <select
              value={selected.sort}
              onChange={(e) => update("sort", e.target.value ? [e.target.value] : [])}
              className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-brand"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>

        {activeCount > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1 text-xs capitalize transition hover:border-brand hover:text-brand"
              >
                {chip.label}
                <span aria-hidden>×</span>
              </button>
            ))}
            <button
              onClick={() => router.replace(pathname, { scroll: false })}
              className="text-xs font-semibold uppercase tracking-wider text-red-600 hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mt-6 flex gap-10">
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-40 max-h-[calc(100vh-12rem)] overflow-y-auto pr-2 pb-8">
              {filterSections}
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 px-6 py-20 text-center">
                <p className="font-display text-xl font-semibold">Nothing matches these filters</p>
                <p className="mt-2 max-w-sm text-sm text-neutral-500">
                  Try removing a filter or two — the good stuff is one click away.
                </p>
                <button
                  onClick={() => router.replace(pathname, { scroll: false })}
                  className="mt-5 rounded-full bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
              <p className="font-semibold">Filters</p>
              {activeCount > 0 && (
                <button
                  onClick={() => router.replace(pathname, { scroll: false })}
                  className="text-xs font-semibold uppercase tracking-wider text-red-600"
                >
                  Clear all ({activeCount})
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{filterSections}</div>
            <div className="border-t border-neutral-100 p-4">
              <button
                onClick={() => setDrawerOpen(false)}
                className="w-full rounded-xl bg-brand py-3 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Show {filtered.length} items
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-neutral-200 bg-white/95 p-3 backdrop-blur lg:hidden">
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-ink py-3 text-xs font-semibold uppercase tracking-wider"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Filter{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
        <select
          value={selected.sort}
          onChange={(e) => update("sort", e.target.value ? [e.target.value] : [])}
          className="flex-1 rounded-full border border-ink bg-white px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider outline-none"
        >
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>Sort: {s.label}</option>
          ))}
        </select>
      </div>
    </main>
  );
}

function FilterSections({
  facets,
  selected,
  products,
  passesOthers,
  onToggle,
}: {
  facets: { subs: string[]; sizes: string[]; colors: [string, string][]; occasions: string[] };
  selected: SelectedFilters;
  products: Product[];
  passesOthers: (dim: FilterKey, p: Product) => boolean;
  onToggle: (key: FilterKey | "rating" | "disc", value: string) => void;
}) {
  function count(dim: FilterKey, test: (p: Product) => boolean): number {
    return products.filter((p) => passesOthers(dim, p) && test(p)).length;
  }

  return (
    <div className="space-y-7">
      <Section title="Category">
        <ul className="space-y-2.5">
          {facets.subs.map((sub) => (
            <li key={sub}>
              <CheckRow
                label={`${sub} (${count("sub", (p) => p.subcategory === sub)})`}
                checked={selected.sub.includes(sub)}
                onChange={() => onToggle("sub", sub)}
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Size">
        <div className="flex flex-wrap gap-2">
          {facets.sizes.map((size) => {
            const active = selected.size.includes(size);
            return (
              <button
                key={size}
                onClick={() => onToggle("size", size)}
                className={`min-w-10 rounded-md border px-2 py-1.5 text-xs font-medium transition ${
                  active ? "border-brand bg-brand text-white" : "border-neutral-300 hover:border-ink"
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Colour">
        <div className="grid grid-cols-6 gap-2.5">
          {facets.colors.map(([name, hex]) => {
            const active = selected.color.includes(name);
            return (
              <button
                key={name}
                title={name}
                onClick={() => onToggle("color", name)}
                aria-label={`Filter colour ${name}`}
                aria-pressed={active}
                className={`h-7 w-7 rounded-full transition ${
                  active ? "ring-2 ring-brand ring-offset-2" : "border border-neutral-300 hover:scale-110"
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
        </div>
      </Section>

      <Section title="Price">
        <ul className="space-y-2.5">
          {PRICE_BUCKETS.map((bucket) => (
            <li key={bucket.key}>
              <CheckRow
                label={`${bucket.label} (${count("price", (p) => bucket.test(p.price))})`}
                checked={selected.price.includes(bucket.key)}
                onChange={() => onToggle("price", bucket.key)}
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Occasion">
        <div className="flex flex-wrap gap-2">
          {facets.occasions.map((occ) => {
            const active = selected.occ.includes(occ);
            return (
              <button
                key={occ}
                onClick={() => onToggle("occ", occ)}
                className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
                  active
                    ? "border-brand bg-brand/10 text-brand"
                    : "border-neutral-300 text-neutral-600 hover:border-ink"
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Customer Rating">
        <ul className="space-y-2.5">
          {["4", "3"].map((r) => (
            <li key={r}>
              <CheckRow
                label={`${r}★ & above (${count("rating", (p) => p.rating >= Number(r))})`}
                checked={selected.rating === r}
                onChange={() => onToggle("rating", r)}
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Discount">
        <ul className="space-y-2.5">
          {["50", "30"].map((d) => (
            <li key={d}>
              <CheckRow
                label={`${d}% or more (${count("disc", (p) => discountPercent(p) >= Number(d))})`}
                checked={selected.disc === d}
                onChange={() => onToggle("disc", d)}
              />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b border-neutral-100 pb-6 last:border-none last:pb-0">
      <p className="mb-3.5 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-800">
        {title}
      </p>
      {children}
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm capitalize text-neutral-600 transition hover:text-ink">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-[#7a1f3d]"
      />
      {label}
    </label>
  );
}
