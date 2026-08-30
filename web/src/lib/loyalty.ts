const KEY = "velvora_points";
const EVENT = "velvora-points";

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribePoints(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

const cache: { raw: string | null; value: number } = { raw: null, value: 0 };

export function getPoints(): number {
  if (typeof window === "undefined") return 0;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw) return cache.value;
  let value = 0;
  try {
    value = Number(JSON.parse(raw ?? "0")) || 0;
  } catch {
    value = 0;
  }
  cache.raw = raw;
  cache.value = value;
  return value;
}

export function getServerPoints(): number {
  return 0;
}

export function awardPoints(points: number) {
  if (points <= 0) return;
  const next = getPoints() + points;
  const raw = JSON.stringify(next);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = next;
  emit();
}
