import { COUPONS, type Coupon } from "@/data/coupons";

export const FREE_SHIP_THRESHOLD = 999;
export const SHIPPING_FEE = 99;

const KEY = "velvora_coupons";
const EVENT = "velvora-coupons";

function emit() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function subscribeCoupons(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

const cache: { raw: string | null; value: Coupon[] | null } = { raw: null, value: null };

export function getCoupons(): Coupon[] {
  if (typeof window === "undefined") return COUPONS;
  const raw = localStorage.getItem(KEY);
  if (cache.raw === raw && cache.value) return cache.value;
  let value: Coupon[] | null = null;
  try {
    const parsed = JSON.parse(raw ?? "null") as Coupon[] | null;
    if (Array.isArray(parsed)) value = parsed;
  } catch {
    value = null;
  }
  cache.raw = raw;
  cache.value = value ?? COUPONS;
  return cache.value;
}

function persist(list: Coupon[]) {
  const raw = JSON.stringify(list);
  localStorage.setItem(KEY, raw);
  cache.raw = raw;
  cache.value = list;
  emit();
}

export function addCoupon(coupon: Coupon) {
  persist([coupon, ...getCoupons().filter((c) => c.code !== coupon.code)]);
}

export function toggleCoupon(code: string) {
  persist(
    getCoupons().map((c) =>
      c.code === code ? { ...c, active: !(c.active ?? true) } : c
    )
  );
}

export function deleteCoupon(code: string) {
  persist(getCoupons().filter((c) => c.code !== code));
}

export type CouponResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; message: string };

export function validateCoupon(code: string, bagTotal: number): CouponResult {
  const coupon = getCoupons().find((c) => c.code === code.trim().toUpperCase());
  if (!coupon || coupon.active === false)
    return { ok: false, message: `"${code}" is not a valid code. Try WELCOME10.` };
  if (bagTotal < coupon.minOrder)
    return {
      ok: false,
      message: `Add items worth ₹${(coupon.minOrder - bagTotal).toLocaleString("en-IN")} more to use ${coupon.code}.`,
    };
  return { ok: true, coupon };
}

export function couponDiscount(coupon: Coupon, bagTotal: number): number {
  if (coupon.type === "flat") return Math.min(coupon.value ?? 0, bagTotal);
  if (coupon.type === "percent") {
    const raw = Math.round((bagTotal * (coupon.value ?? 0)) / 100);
    return Math.min(raw, coupon.maxDiscount ?? raw);
  }
  return 0;
}

export function shippingFor(bagTotal: number, coupon?: Coupon): number {
  if (coupon?.type === "freeship") return 0;
  return bagTotal === 0 || bagTotal >= FREE_SHIP_THRESHOLD ? 0 : SHIPPING_FEE;
}
