import { PRODUCTS } from "@/data/products";
import type { Product, VariantStock } from "@/types/product";

export { PRODUCTS };

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function discountPercent(p: Product): number {
  return Math.round(((p.mrp - p.price) / p.mrp) * 100);
}

export function variantQty(productId: string, color: string, size: string): number {
  const s = `${productId}:${color}:${size}`;
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 12 === 0 ? 0 : 1 + (h % 8);
}

export function getVariants(product: Product): VariantStock[] {
  const out: VariantStock[] = [];
  for (const color of product.colors)
    for (const size of product.sizes)
      out.push({ size, color: color.name, qty: variantQty(product.id, color.name, size) });
  return out;
}

export function totalStock(product: Product): number {
  return getVariants(product).reduce((sum, v) => sum + v.qty, 0);
}

export function getByGender(gender: Product["gender"]): Product[] {
  return PRODUCTS.filter((p) => p.gender === gender);
}

export function findBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function findById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function newArrivals(count: number): Product[] {
  return [...PRODUCTS]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, count);
}

export function relatedTo(product: Product, count = 4, list: Product[] = PRODUCTS): Product[] {
  const sameSub = list.filter(
    (p) => p.id !== product.id && p.gender === product.gender && p.subcategory === product.subcategory
  );
  const sameGender = list.filter(
    (p) => p.id !== product.id && p.gender === product.gender && !sameSub.includes(p)
  );
  return [...sameSub, ...sameGender].slice(0, count);
}
