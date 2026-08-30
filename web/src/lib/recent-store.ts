const KEY = "velvora_recent";
const EVENT = "velvora-recent";
const MAX = 10;

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeRecent(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

const EMPTY: string[] = [];

const cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

export function getRecent(): string[] {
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

export function getServerRecent(): string[] {
  return EMPTY;
}

export function recordView(productId: string) {
  const ids = getRecent().filter((id) => id !== productId);
  localStorage.setItem(KEY, JSON.stringify([productId, ...ids].slice(0, MAX)));
  emit();
}
