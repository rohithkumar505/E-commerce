"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ProductArt } from "@/components/products/ProductArt";
import type { Product, ArtType } from "@/types/product";
import { formatPrice, variantQty } from "@/lib/products";
import {
  removeProduct,
  saveProduct,
  slugTaken,
  useCatalogList,
} from "@/lib/catalog-store";
import { CATEGORY_NAV } from "@/lib/constants";

const ART_TYPES: ArtType[] = [
  "tshirt", "shirt", "kurta", "dress", "saree", "jeans",
  "lehenga", "hoodie", "jacket", "frock", "coord", "romper",
];
const FITS = ["Regular", "Slim", "Relaxed", "Oversized", "A-Line", "Flared", "Straight"];
const PATTERNS = ["Solid", "Printed", "Embroidered", "Checked", "Striped"];

function subcategoriesFor(gender: Product["gender"]): string[] {
  const cat = CATEGORY_NAV.find((c) => c.label.toLowerCase() === gender);
  if (!cat) return [];
  return [...new Set(cat.columns.flatMap((col) => col.items))].filter(
    (i) => i !== "Sale" && i !== "New Arrivals"
  );
}

export default function AdminProductsPage() {
  const catalog = useCatalogList();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (p) => p.name.toLowerCase().includes(q) || p.subcategory.toLowerCase().includes(q)
    );
  }, [catalog, query]);

  function onDelete(product: Product) {
    if (confirm(`Delete "${product.name}" from the catalog?`)) removeProduct(product.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Products</h1>
          <p className="mt-1 text-sm text-slate-500">
            {catalog.length} items live on the storefront · edits reflect instantly
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-brand px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark"
        >
          + Add Product
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or category…"
        className="w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand"
      />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="px-5 py-3 font-semibold">Product</th>
              <th className="px-5 py-3 font-semibold">Category</th>
              <th className="px-5 py-3 font-semibold">Price</th>
              <th className="px-5 py-3 font-semibold">Stock</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((product) => {
              const oosVariants = product.colors.reduce(
                (sum, c) =>
                  sum + product.sizes.filter((s) => variantQty(product.id, c.name, s) === 0).length,
                0
              );
              const totalVariants = product.colors.length * product.sizes.length;
              return (
                <tr key={product.id} className="border-b border-slate-50 last:border-none hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="w-11 shrink-0 overflow-hidden rounded-lg bg-paper">
                        <ProductArt art={product.art} colorHex={product.colors[0].hex} className="h-full w-full" />
                      </span>
                      <span className="min-w-0">
                        <Link href={`/product/${product.slug}`} className="block max-w-52 truncate font-medium hover:text-brand">
                          {product.name}
                        </Link>
                        <span className="text-[11px] capitalize text-slate-400">{product.brandLabel}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 capitalize text-slate-600">
                    {product.gender} · {product.subcategory}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold">{formatPrice(product.price)}</span>
                    <span className="ml-1.5 text-[11px] text-slate-400 line-through">{formatPrice(product.mrp)}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    {oosVariants === 0 ? (
                      <span className="rounded bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">In stock</span>
                    ) : (
                      <span className="rounded bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-600">
                        {oosVariants}/{totalVariants} OOS
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-3 text-xs font-semibold">
                      <button onClick={() => setEditing(product)} className="text-brand hover:underline">Edit</button>
                      <button onClick={() => onDelete(product)} className="text-red-600 hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm existing={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function ProductForm({
  existing,
  onClose,
}: {
  existing: Product | null;
  onClose: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [gender, setGender] = useState<Product["gender"]>(existing?.gender ?? "women");
  const [subcategory, setSubcategory] = useState(
    existing?.subcategory ?? subcategoriesFor("women")[0]
  );
  const [price, setPrice] = useState(existing ? String(existing.price) : "");
  const [mrp, setMrp] = useState(existing ? String(existing.mrp) : "");
  const [fabric, setFabric] = useState(existing?.fabric ?? "");
  const [fit, setFit] = useState(existing?.fit ?? "Regular");
  const [pattern, setPattern] = useState(existing?.pattern ?? "Solid");
  const [art, setArt] = useState<ArtType>(existing?.art ?? "tshirt");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  function onSubmit() {
    setError(null);
    if (name.trim().length < 3) return fail("Name must be at least 3 characters.");
    const priceNum = Number(price);
    const mrpNum = Number(mrp);
    if (!Number.isFinite(priceNum) || priceNum <= 0) return fail("Enter a valid selling price.");
    if (!Number.isFinite(mrpNum) || mrpNum < priceNum)
      return fail("MRP must be greater than or equal to selling price.");
    if (description.trim().length < 20)
      return fail("Description needs at least 20 characters.");

    const baseSlug = `${gender}-${name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;
    let slug = baseSlug;
    let n = 2;
    while (slugTaken(slug, existing?.id)) slug = `${baseSlug}-${n++}`;

    saveProduct({
      id: existing?.id ?? `adm-${Date.now().toString(36)}`,
      slug,
      name: name.trim(),
      brandLabel: existing?.brandLabel ?? "Velvora Studio",
      gender,
      subcategory,
      art,
      price: Math.round(priceNum),
      mrp: Math.round(mrpNum),
      colors: existing?.colors ?? [{ name: "Black", hex: "#171310" }],
      sizes: existing?.sizes ?? ["S", "M", "L", "XL"],
      fabric: fabric.trim() || "Cotton",
      fit,
      pattern,
      occasion: existing?.occasion ?? ["Casual"],
      rating: existing?.rating ?? 0,
      reviewCount: existing?.reviewCount ?? 0,
      description: description.trim(),
      highlights: existing?.highlights ?? [
        `${fabric.trim() || "Cotton"} fabric`,
        `${fit} fit · ${pattern.toLowerCase()}`,
      ],
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      isNew: true,
    });
    onClose();

    function fail(msg: string) {
      setError(msg);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        aria-label="Close form"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
      />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl animate-rise">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-bold">
            {existing ? "Edit Product" : "Add New Product"}
          </p>
          <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-neutral-400 hover:text-ink">
            ×
          </button>
        </div>

        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}

        <div className="mt-4 space-y-3 text-sm">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name" className={f} />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={gender}
              onChange={(e) => {
                const g = e.target.value as Product["gender"];
                setGender(g);
                setSubcategory(subcategoriesFor(g)[0]);
              }}
              className={f}
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
              <option value="kids">Kids</option>
            </select>
            <select value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className={f}>
              {subcategoriesFor(gender).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
              placeholder="Selling price ₹"
              inputMode="numeric"
              className={f}
            />
            <input
              value={mrp}
              onChange={(e) => setMrp(e.target.value.replace(/\D/g, ""))}
              placeholder="MRP ₹"
              inputMode="numeric"
              className={f}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select value={art} onChange={(e) => setArt(e.target.value as ArtType)} aria-label="Garment illustration style" className={f}>
              {ART_TYPES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <select value={fit} onChange={(e) => setFit(e.target.value)} className={f}>
              {FITS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <input value={fabric} onChange={(e) => setFabric(e.target.value)} placeholder="Fabric — e.g. Cotton Silk" className={f} />
          <select value={pattern} onChange={(e) => setPattern(e.target.value)} className={f}>
            {PATTERNS.map((pt) => (
              <option key={pt}>{pt}</option>
            ))}
          </select>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description shown on the product page…"
            rows={3}
            className={`${f} resize-none`}
          />
        </div>

        <div className="mt-5 flex gap-3">
          <button
            onClick={onSubmit}
            className="flex-1 rounded-lg bg-brand py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark"
          >
            {existing ? "Save Changes" : "Publish to Storefront"}
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

const f =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10";
