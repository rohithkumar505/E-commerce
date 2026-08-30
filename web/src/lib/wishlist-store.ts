const KEY = "velvora_wishlist";
const EVENT = "velvora-wishlist";

export function subscribeWishlist(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

const EMPTY: string[] = [];

const cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

export function getWishlist(): string[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw) return cache.value;
  let value: string[] = [];
  try {
    value = JSON.parse(raw ?? "[]") as string[];
  } catch {
    value = [];
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getServerWishlist(): string[] {
  return EMPTY;
}

export function toggleWishlist(productId: string): boolean {
  const ids = getWishlist();
  const has = ids.includes(productId);
  const next = has ? ids.filter((i) => i !== productId) : [...ids, productId];
  localStorage.setItem(KEY, JSON.stringify(next));
  emit();
  return !has;
}
