import type { Order } from "@/types/order";

const KEY = "velvora_orders";
const EVENT = "velvora-orders";

export function subscribeOrders(listener: () => void): () => void {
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

const EMPTY: Order[] = [];

const cache: { raw: string | null; value: Order[] } = { raw: null, value: EMPTY };

export function getOrders(): Order[] {
  if (typeof window === "undefined") return EMPTY;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw) return cache.value;
  let value: Order[] = [];
  try {
    value = JSON.parse(raw ?? "[]") as Order[];
  } catch {
    value = [];
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getServerOrders(): Order[] {
  return EMPTY;
}

export function createOrder(order: Omit<Order, "id" | "placedAt" | "status">): Order {
  const full: Order = {
    ...order,
    id: `VEL-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`,
    placedAt: new Date().toISOString(),
    status: "placed",
  };
  localStorage.setItem(KEY, JSON.stringify([full, ...getOrders()]));
  emit();
  return full;
}

export function findOrder(id: string): Order | undefined {
  return getOrders().find((o) => o.id === id);
}

const FLOW: Order["status"][] = ["placed", "packed", "shipped", "delivered"];

export function advanceOrderStatus(id: string): Order | undefined {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return undefined;
  const currentIdx = FLOW.indexOf(orders[idx].status);
  if (currentIdx === -1 || currentIdx === FLOW.length - 1) return orders[idx];
  orders[idx] = { ...orders[idx], status: FLOW[currentIdx + 1] };
  const raw = JSON.stringify(orders);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = orders;
  emit();
  return orders[idx];
}

export function setOrderStatus(id: string, status: Order["status"]) {
  const orders = getOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return;
  orders[idx] = { ...orders[idx], status };
  const raw = JSON.stringify(orders);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = orders;
  emit();
}
