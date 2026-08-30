import { PRODUCTS } from "@/data/products";
import { CATEGORY_NAV } from "@/lib/constants";
import type { Product } from "@/types/product";

export const POPULAR_SEARCHES = [
  "Kurta sets",
  "Sarees",
  "Oversized t-shirt",
  "Jeans",
  "Co-ord sets",
  "Dresses",
];

export function normalize(s: string): string {
  return s.toLowerCase().trim();
}

function isSubsequence(query: string, text: string): boolean {
  let i = 0;
  for (const ch of text) {
    if (ch === query[i]) i++;
    if (i === query.length) return true;
  }
  return i === query.length;
}

export function scoreProduct(p: Product, rawQuery: string): number {
  const q = normalize(rawQuery);
  if (!q) return -1;
  const name = normalize(p.name);
  const brand = normalize(p.brandLabel);
  const tags = normalize(
    [p.subcategory, p.fabric, p.pattern, p.fit, ...p.occasion].join(" ")
  );

  if (name.startsWith(q)) return 100;
  if (name.includes(` ${q}`)) return 90;
  if (name.includes(q)) return 82;
  if (brand.startsWith(q) || brand.includes(q)) return 74;
  if (tags.includes(q)) return 66;
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1 && words.every((w) => name.includes(w) || tags.includes(w))) return 62;
  if (isSubsequence(name, q)) return 44;
  if (isSubsequence(tags, q)) return 38;
  return -1;
}

export function searchProducts(query: string, list: Product[] = PRODUCTS): Product[] {
  return list.map((p) => ({ p, s: scoreProduct(p, query) }))
    .filter(({ s }) => s > 0)
    .sort((a, b) => b.s - a.s || b.p.rating - a.p.rating)
    .map(({ p }) => p);
}

export interface CategoryHit {
  label: string;
  href: string;
}

export function suggestCategories(query: string): CategoryHit[] {
  const q = normalize(query);
  if (!q) return [];
  const hits: CategoryHit[] = [];
  for (const cat of CATEGORY_NAV) {
    if (normalize(cat.label).includes(q))
      hits.push({ label: cat.label, href: cat.href });
    for (const col of cat.columns)
      for (const item of col.items)
        if (
          item !== "Sale" &&
          item !== "New Arrivals" &&
          normalize(item).includes(q) &&
          hits.length < 4 &&
          !hits.some((h) => h.label === item)
        )
          hits.push({ label: item, href: `${cat.href}?sub=${encodeURIComponent(item.toLowerCase())}` });
  }
  return hits;
}

export function suggestBrands(query: string, list: Product[] = PRODUCTS): string[] {
  const q = normalize(query);
  if (!q) return [];
  return [...new Set(list.map((p) => p.brandLabel))]
    .filter((b) => normalize(b).includes(q))
    .slice(0, 3);
}
