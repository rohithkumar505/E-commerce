export interface ReturnRequest {
  orderId: string;
  itemKeys: string[];
  reason: string;
  comment?: string;
  status: "requested" | "approved" | "picked-up" | "refunded";
}

const KEY = "velvora_returns";
const EVENT = "velvora-returns";

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeReturns(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

type ReturnMap = Record<string, ReturnRequest>;
const EMPTY: ReturnMap = {};

const cache: { raw: string | null; value: ReturnMap } = { raw: null, value: EMPTY };

export function getReturns(): ReturnMap {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw) return cache.value;
  let value: ReturnMap = {};
  try {
    value = JSON.parse(raw ?? "{}") as ReturnMap;
  } catch {
    value = {};
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getServerReturns(): ReturnMap {
  return EMPTY;
}

export function requestReturn(
  orderId: string,
  itemKeys: string[],
  reason: string,
  comment?: string
) {
  const map = { ...getReturns() };
  map[orderId] = { orderId, itemKeys, reason, comment, status: "requested" };
  const raw = JSON.stringify(map);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = map;
  emit();
}
