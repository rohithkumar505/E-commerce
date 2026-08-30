"use client";

import { useEffect, useState } from "react";
import { PRODUCTS } from "@/data/products";
import type { Product } from "@/types/product";

const KEY = "velvora_catalog";
const EVENT = "velvora-catalog";

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeCatalog(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

const cache: { raw: string | null; value: Product[] | null } = { raw: null, value: null };

/** Admin-edited catalog if it has been persisted, otherwise the seeded base catalog. */
export function getSavedCatalog(): Product[] | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw) return cache.value;
  let value: Product[] | null = null;
  try {
    const parsed = JSON.parse(raw ?? "null") as Product[] | null;
    if (Array.isArray(parsed)) value = parsed;
  } catch {
    value = null;
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getMergedCatalog(): Product[] {
  return getSavedCatalog() ?? PRODUCTS;
}

function persist(list: Product[]) {
  const raw = JSON.stringify(list);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = list;
  emit();
}

export function saveProduct(product: Product) {
  const list = [...getMergedCatalog()];
  const idx = list.findIndex((p) => p.id === product.id);
  if (idx >= 0) list[idx] = product;
  else list.unshift(product);
  persist(list);
}

export function removeProduct(id: string) {
  persist(getMergedCatalog().filter((p) => p.id !== id));
}

export function slugTaken(slug: string, exceptId?: string): boolean {
  return getMergedCatalog().some((p) => p.slug === slug && p.id !== exceptId);
}

/** Mounted-gated catalog so SSR renders the base list and avoids hydration mismatches. */
export function useCatalogList(): Product[] {
  const [mounted, setMounted] = useState(false);
  const [list, setList] = useState<Product[]>(PRODUCTS);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
      setList(getMergedCatalog());
    }, 0);
    const unsub = subscribeCatalog(() => setList(getMergedCatalog()));
    return () => {
      clearTimeout(timer);
      unsub();
    };
  }, []);

  return mounted ? list : PRODUCTS;
}

export function findByIdIn(list: Product[], id: string): Product | undefined {
  return list.find((p) => p.id === id);
}

export function findBySlugIn(list: Product[], slug: string): Product | undefined {
  return list.find((p) => p.slug === slug);
}
