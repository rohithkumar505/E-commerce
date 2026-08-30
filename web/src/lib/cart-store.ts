import type { BagItem } from "@/types/product";

const CART_KEY = "velvora_cart";
const CART_EVENT = "velvora-cart";

export function subscribeCart(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(CART_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CART_EVENT, listener);
  };
}

function emit() {
  window.dispatchEvent(new Event(CART_EVENT));
}

const EMPTY: BagItem[] = [];

const cache: { raw: string | null; value: BagItem[] } = { raw: null, value: EMPTY };

export function getCart(): BagItem[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(CART_KEY);
  if (cache.raw === raw) return cache.value;
  let value: BagItem[] = [];
  try {
    value = JSON.parse(raw ?? "[]") as BagItem[];
  } catch {
    value = [];
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getServerCart(): BagItem[] {
  return EMPTY;
}

function write(items: BagItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  emit();
}

export function addToCart(item: Omit<BagItem, "qty">, qty = 1) {
  const items = getCart();
  const idx = items.findIndex(
    (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
  );
  if (idx >= 0) items[idx] = { ...items[idx], qty: Math.min(items[idx].qty + qty, 10) };
  else items.push({ ...item, qty });
  write(items);
}

export function setQty(productId: string, size: string, color: string, qty: number) {
  let items = getCart();
  if (qty <= 0) items = items.filter((i) => !(i.productId === productId && i.size === size && i.color === color));
  else
    items = items.map((i) =>
      i.productId === productId && i.size === size && i.color === color ? { ...i, qty: Math.min(qty, 10) } : i
    );
  write(items);
}

export function removeFromCart(productId: string, size: string, color: string) {
  write(getCart().filter((i) => !(i.productId === productId && i.size === size && i.color === color)));
}

export function clearCart() {
  write([]);
}

export function cartCount(items: BagItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

const SAVED_KEY = "velvora_saved";

const savedCache: { raw: string | null; value: BagItem[] } = { raw: null, value: EMPTY };

export function getSaved(): BagItem[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(SAVED_KEY);
  if (savedCache.raw === raw) return savedCache.value;
  let value: BagItem[] = [];
  try {
    value = JSON.parse(raw ?? "[]") as BagItem[];
  } catch {
    value = [];
  }
  savedCache.raw = raw;
  savedCache.value = value;
  return value;
}

function writeSaved(items: BagItem[]) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(items));
  emit();
}

export function saveForLater(item: BagItem) {
  const items = getCart().filter(
    (i) => !(i.productId === item.productId && i.size === item.size && i.color === item.color)
  );
  write(items);
  const saved = getSaved();
  if (!saved.some((i) => i.productId === item.productId && i.size === item.size && i.color === item.color))
    writeSaved([item, ...saved]);
}

export function moveSavedToBag(productId: string, size: string, color: string) {
  const saved = getSaved();
  const item = saved.find(
    (i) => i.productId === productId && i.size === size && i.color === color
  );
  if (!item) return;
  writeSaved(saved.filter((i) => i !== item));
  addToCart(item, item.qty);
}

export function removeSaved(productId: string, size: string, color: string) {
  writeSaved(
    getSaved().filter(
      (i) => !(i.productId === productId && i.size === size && i.color === color)
    )
  );
}

const COUPON_KEY = "velvora_coupon";

const couponCache: { raw: string | null; value: string } = { raw: null, value: "" };

export function getAppliedCouponCode(): string {
  if (typeof window === "undefined") return "";
  const raw = localStorage.getItem(COUPON_KEY);
  if (couponCache.raw === raw) return couponCache.value;
  couponCache.raw = raw;
  couponCache.value = raw ? (JSON.parse(raw) as string) : "";
  return couponCache.value;
}

export function applyCouponStore(code: string) {
  const clean = code.trim().toUpperCase();
  localStorage.setItem(COUPON_KEY, JSON.stringify(clean));
  couponCache.raw = JSON.stringify(clean);
  couponCache.value = clean;
  emit();
}

export function removeCouponStore() {
  localStorage.removeItem(COUPON_KEY);
  couponCache.raw = null;
  couponCache.value = "";
  emit();
}
