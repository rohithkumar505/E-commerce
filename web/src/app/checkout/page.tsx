"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { ProductArt } from "@/components/products/ProductArt";
import type { OrderAddress, PaymentMethod } from "@/types/order";
import {
  clearCart,
  cartCount,
  getAppliedCouponCode,
  getCart,
  getServerCart,
  removeCouponStore,
  subscribeCart,
} from "@/lib/cart-store";
import { couponDiscount, shippingFor, validateCoupon } from "@/lib/coupons";
import { formatPrice, PRODUCTS, variantQty } from "@/lib/products";
import { createOrder } from "@/lib/orders-store";
import { awardPoints } from "@/lib/loyalty";

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));

function fmtDate(ms: number): string {
  return new Date(ms).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

const STEPS = ["Address", "Delivery", "Payment"];
const STATES = [
  "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala",
  "Madhya Pradesh", "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu",
  "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra"];
const EXPRESS_FEE = 149;
const COD_FEE = 49;
const GIFT_WRAP_FEE = 49;

const emptyAddress: OrderAddress = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const items = useSyncExternalStore(subscribeCart, getCart, getServerCart);
  const appliedCode = useSyncExternalStore(subscribeCart, getAppliedCouponCode, () => "");

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<OrderAddress>(emptyAddress);
  const [email, setEmail] = useState("");
  const [addrError, setAddrError] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<"standard" | "express">("standard");
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [vpa, setVpa] = useState("");
  const [cardNo, setCardNo] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvv, setCvv] = useState("");
  const [bank, setBank] = useState(BANKS[0]);
  const [processing, setProcessing] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const liveItems = items.filter((i) => variantQty(i.productId, i.color, i.size) > 0);
  const bagTotal = liveItems.reduce((s, i) => s + i.price * i.qty, 0);
  const mrpTotal = liveItems.reduce((s, i) => {
    const p = productMap.get(i.productId);
    return s + (p?.mrp ?? i.price) * i.qty;
  }, 0);
  const productDiscount = mrpTotal - bagTotal;

  const appliedResult = appliedCode ? validateCoupon(appliedCode, bagTotal) : null;
  const couponOk = appliedResult?.ok ? appliedResult.coupon : undefined;
  const couponOff = couponOk ? couponDiscount(couponOk, bagTotal) : 0;

  const standardShipping = shippingFor(bagTotal - couponOff, couponOk);
  const shippingFee = delivery === "express" ? EXPRESS_FEE : standardShipping;
  const codFee = payment === "cod" ? COD_FEE : 0;
  const giftFee = giftWrap ? GIFT_WRAP_FEE : 0;
  const total = Math.max(bagTotal - couponOff, 0) + shippingFee + codFee + giftFee;
  const count = cartCount(items);

  const etaDays = delivery === "express" ? 2 : 4;
  const etaDate = fmtDate(now + etaDays * 86400000);

  useEffect(() => {
    const timer = setTimeout(() => {
      setEmail((e) => e || user?.email || "");
      setAddress((a) =>
        a.fullName ? a : { ...emptyAddress, fullName: user?.name ?? "", phone: user?.phone ?? "" }
      );
    }, 0);
    return () => clearTimeout(timer);
  }, [user]);

  function validateAddress(): boolean {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setAddrError("Enter a valid email for order updates.");
      return false;
    }
    if (!address.fullName.trim()) return fail("Enter the full name.");
    if (!/^\d{10}$/.test(address.phone.replace(/\D/g, ""))) return fail("Enter a valid 10-digit phone number.");
    if (address.line1.trim().length < 5) return fail("Address line 1 looks too short.");
    if (!address.city.trim() || !address.state) return fail("Enter city and select state.");
    if (!/^\d{6}$/.test(address.pincode)) return fail("Pincode must be 6 digits.");
    setAddrError(null);
    return true;

    function fail(msg: string) {
      setAddrError(msg);
      return false;
    }
  }

  function validatePayment(): boolean {
    if (payment === "upi" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(vpa))
      return failPay("Enter a valid UPI ID (example: name@okbank).");
    if (payment === "card") {
      if (cardNo.replace(/\s/g, "").length !== 16) return failPay("Card number must be 16 digits.");
      if (!/^\d{2}\/\d{2}$/.test(cardExp)) return failPay("Expiry must be MM/YY.");
      if (cardCvv.length !== 3) return failPay("CVV must be 3 digits.");
    }
    setPayError(null);
    return true;

    function failPay(msg: string) {
      setPayError(msg);
      return false;
    }
  }

  function next() {
    if (step === 0 && !validateAddress()) return;
    setStep((s) => Math.min(s + 1, 2));
  }

  function pay() {
    if (!validatePayment()) return;
    setProcessing(true);
    setTimeout(() => {
      const order = createOrder({
        items: liveItems.map((i) => ({
          productId: i.productId,
          slug: i.slug,
          name: i.name,
          size: i.size,
          color: i.color,
          colorHex: productMap.get(i.productId)?.colors.find((c) => c.name === i.color)?.hex ?? "#d8cbb0",
          art: productMap.get(i.productId)?.art ?? "tshirt",
          price: i.price,
          mrp: productMap.get(i.productId)?.mrp ?? i.price,
          qty: i.qty,
        })),
        address,
        email,
        delivery,
        giftWrap,
        giftMessage: giftWrap && giftMessage.trim() ? giftMessage.trim() : undefined,
        paymentMethod: payment,
        amounts: {
          mrpTotal,
          productDiscount,
          couponCode: couponOk?.code,
          couponDiscount: couponOff,
          shippingFee,
          codFee,
          giftWrapFee: giftFee,
          total,
        },
      });
      clearCart();
      removeCouponStore();
      awardPoints(Math.floor(total / 100));
      router.replace(`/order/${order.id}`);
    }, 1800);
  }

  if (liveItems.length === 0 && !processing) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col items-center px-4 py-28 text-center">
        <p className="font-display text-2xl font-bold">Nothing to check out</p>
        <p className="mt-2 text-sm text-neutral-500">Your bag is empty — add something you love first.</p>
        <Link href="/women" className="mt-6 rounded-full bg-brand px-7 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark">
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 md:px-10">
      <div className="flex items-center justify-center gap-0 sm:gap-0">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center">
            <button
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className="flex flex-col items-center gap-1.5 disabled:cursor-default"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-bold transition ${
                  i < step
                    ? "border-brand bg-brand text-white"
                    : i === step
                      ? "border-brand bg-white text-brand ring-4 ring-brand/15"
                      : "border-neutral-300 bg-white text-neutral-300"
                }`}
              >
                {i < step ? "✓" : i + 1}
              </span>
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${i <= step ? "text-ink" : "text-neutral-400"}`}>
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <span className={`mx-2 mb-5 h-px w-10 sm:w-20 ${i < step ? "bg-brand" : "bg-neutral-200"}`} />
            )}
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <section className="space-y-6">
          {step === 0 && (
            <>
              <Panel title="Contact">
                {!user && (
                  <p className="mb-4 rounded-lg bg-paper px-3.5 py-2.5 text-xs leading-relaxed text-neutral-500">
                    Checking out as <strong className="text-ink">guest</strong>. Have an account?{" "}
                    <Link href="/login" className="font-semibold text-brand hover:underline">Login</Link> for faster checkout.
                  </p>
                )}
                <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email for order updates" className={field} />
              </Panel>

              <Panel title="Shipping Address">
                {user && user.addresses.length > 0 && (
                  <div className="mb-5 space-y-3">
                    {user.addresses.map((a) => {
                      const active =
                        address.line1 === a.line1 &&
                        address.pincode === a.pincode &&
                        address.fullName === a.fullName;
                      return (
                        <button
                          key={a.id}
                          onClick={() => setAddress({ ...a })}
                          className={`block w-full rounded-xl border p-4 text-left transition ${
                            active ? "border-brand bg-brand/[0.04]" : "border-neutral-200 hover:border-neutral-400"
                          }`}
                        >
                          <p className="text-sm font-semibold">
                            {a.fullName}
                            <span className="ml-2 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] uppercase text-neutral-500">{a.type}</span>
                            {a.isDefault && <span className="ml-1.5 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] uppercase text-brand">Default</span>}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                            {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} — {a.pincode} · {a.phone}
                          </p>
                        </button>
                      );
                    })}
                    <p className="text-center text-[11px] uppercase tracking-wider text-neutral-400">— or deliver somewhere else —</p>
                  </div>
                )}
                <AddressForm address={address} onChange={setAddress} />
              </Panel>

              {addrError && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">{addrError}</p>}
              <PrimaryButton onClick={next}>Deliver here</PrimaryButton>
            </>
          )}

          {step === 1 && (
            <>
              <Panel title="Delivery Speed">
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    { key: "standard", title: "Standard Delivery", sub: `Arrives by ${fmtDate(now + 4 * 864e5)}`, fee: standardShipping === 0 ? "FREE" : formatPrice(standardShipping) },
                    { key: "express", title: "Express Delivery", sub: `Arrives by ${fmtDate(now + 2 * 864e5)}`, fee: formatPrice(EXPRESS_FEE) },
                  ] as const).map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setDelivery(opt.key)}
                      className={`rounded-xl border p-4 text-left transition ${delivery === opt.key ? "border-brand bg-brand/[0.04] ring-1 ring-brand" : "border-neutral-200 hover:border-neutral-400"}`}
                    >
                      <p className="text-sm font-semibold">{opt.title}</p>
                      <p className="mt-1 text-xs text-neutral-500">{opt.sub}</p>
                      <p className={`mt-2 text-xs font-bold ${opt.fee === "FREE" ? "text-emerald-700" : ""}`}>{opt.fee}</p>
                    </button>
                  ))}
                </div>
              </Panel>

              <Panel title="Gift Options">
                <label className="flex cursor-pointer items-center gap-3">
                  <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="h-4 w-4 accent-[#7a1f3d]" />
                  <span className="text-sm">
                    Gift wrap this order
                    <span className="ml-2 text-xs text-neutral-400">+{formatPrice(GIFT_WRAP_FEE)} · velvet box & ribbon</span>
                  </span>
                </label>
                {giftWrap && (
                  <textarea
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value.slice(0, 200))}
                    placeholder="Write a gift message (optional)"
                    rows={3}
                    className={`${field} mt-4 resize-none`}
                  />
                )}
              </Panel>

              <div className="flex gap-3">
                <GhostButton onClick={() => setStep(0)}>Back</GhostButton>
                <PrimaryButton onClick={next}>Continue to Payment</PrimaryButton>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Panel title="Payment Method">
                <div className="space-y-3">
                  <PayOption
                    active={payment === "upi"}
                    onSelect={() => setPayment("upi")}
                    title="UPI"
                    sub="GPay · PhonePe · Paytm"
                    badge={<Badges labels={["NPCI", "UPI"]} />}
                  >
                    <input value={vpa} onChange={(e) => setVpa(e.target.value)} placeholder="yourname@okhdfcbank" className={`${field} mt-3 font-mono`} />
                  </PayOption>

                  <PayOption
                    active={payment === "card"}
                    onSelect={() => setPayment("card")}
                    title="Credit / Debit Card"
                    sub="Visa · Mastercard · RuPay"
                    badge={<Badges labels={["Visa", "MC", "RuPay"]} />}
                  >
                    <div className="mt-3 grid gap-3">
                      <input
                        value={cardNo}
                        onChange={(e) => setCardNo(e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "))}
                        placeholder="Card number"
                        inputMode="numeric"
                        className={`${field} font-mono`}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input value={cardExp} onChange={(e) => setCardExp(e.target.value.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(?=\d)/, "$1/"))} placeholder="MM/YY" inputMode="numeric" className={`${field} font-mono`} />
                        <input value={cardCvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="CVV" inputMode="numeric" type="password" className={`${field} font-mono`} />
                      </div>
                    </div>
                  </PayOption>

                  <PayOption
                    active={payment === "netbanking"}
                    onSelect={() => setPayment("netbanking")}
                    title="Net Banking"
                    sub="All major banks"
                    badge={<Badges labels={["RBI", "NPCI"]} />}
                  >
                    <select value={bank} onChange={(e) => setBank(e.target.value)} className={`${field} mt-3`}>
                      {BANKS.map((b) => (<option key={b}>{b}</option>))}
                    </select>
                  </PayOption>

                  <PayOption
                    active={payment === "cod"}
                    onSelect={() => setPayment("cod")}
                    title="Cash on Delivery"
                    sub={`+${formatPrice(COD_FEE)} handling fee`}
                    badge={<Badges labels={["COD"]} />}
                  />
                </div>

                {payError && <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-600">{payError}</p>}
              </Panel>

              <div className="flex gap-3">
                <GhostButton onClick={() => setStep(1)}>Back</GhostButton>
                <PrimaryButton onClick={pay}>
                  {payment === "cod" ? `Place order · ${formatPrice(total)}` : `Pay ${formatPrice(total)} securely`}
                </PrimaryButton>
              </div>

              <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-400">
                <TrustChip label="256-bit SSL" />
                <TrustChip label="PCI-DSS compliant" />
                <TrustChip label="Razorpay secured" />
              </div>
            </>
          )}
        </section>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="rounded-2xl border border-neutral-200 p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">
              Order Summary ({count})
            </p>
            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {liveItems.map((item) => {
                const product = productMap.get(item.productId);
                const hex = product?.colors.find((c) => c.name === item.color)?.hex ?? "#d8cbb0";
                return (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="flex items-center gap-3">
                    <div className="relative w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
                      {product && <ProductArt art={product.art} colorHex={hex} className="h-full w-full" />}
                      <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[9px] font-bold text-paper">
                        {item.qty}
                      </span>
                    </div>
                    <p className="min-w-0 flex-1 truncate text-xs">{item.name}</p>
                    <p className="text-xs font-semibold">{formatPrice(item.price * item.qty)}</p>
                  </div>
                );
              })}
            </div>
            <dl className="mt-5 space-y-2 border-t border-neutral-100 pt-4 text-sm">
              <Row label="Bag total" value={formatPrice(bagTotal)} />
              {couponOff > 0 && <Row label={`Coupon (${appliedCode})`} value={`− ${formatPrice(couponOff)}`} green />}
              <Row label="Shipping" value={shippingFee === 0 ? "FREE" : formatPrice(shippingFee)} green={shippingFee === 0} />
              {codFee > 0 && <Row label="COD fee" value={formatPrice(codFee)} />}
              {giftFee > 0 && <Row label="Gift wrap" value={formatPrice(giftFee)} />}
              <div className="border-t border-neutral-100 pt-3">
                <Row label="Total" value={formatPrice(total)} bold />
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] leading-relaxed text-emerald-700">
              Arrives by <strong>{etaDate}</strong> · Easy 14-day returns
            </p>
          </div>
        </aside>
      </div>

      {processing && (
        <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ink/70 backdrop-blur-sm">
          <div className="flex flex-col items-center rounded-2xl bg-white px-12 py-10 shadow-2xl">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-brand border-t-transparent" />
            <p className="mt-5 text-sm font-semibold">Processing payment…</p>
            <p className="mt-1 text-xs text-neutral-400">Do not press back or refresh</p>
          </div>
        </div>
      )}
    </main>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-neutral-800">{title}</p>
      {children}
    </div>
  );
}

function PayOption({
  active,
  onSelect,
  title,
  sub,
  badge,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  title: string;
  sub: string;
  badge?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className={`rounded-xl border transition ${active ? "border-brand bg-brand/[0.03] ring-1 ring-brand" : "border-neutral-200"}`}>
      <button onClick={onSelect} className="flex w-full items-center gap-3 p-4 text-left">
        <span className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${active ? "border-brand" : "border-neutral-300"}`}>
          {active && <span className="h-2 w-2 rounded-full bg-brand" />}
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">{title}</span>
          <span className="block text-xs text-neutral-400">{sub}</span>
        </span>
        {badge}
      </button>
      {active && children && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function Badges({ labels }: { labels: string[] }) {
  return (
    <span className="hidden shrink-0 gap-1 sm:flex">
      {labels.map((l) => (
        <span key={l} className="rounded border border-neutral-200 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-400">
          {l}
        </span>
      ))}
    </span>
  );
}

function TrustChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z" />
      </svg>
      {label}
    </span>
  );
}

function AddressForm({
  address,
  onChange,
}: {
  address: OrderAddress;
  onChange: (a: OrderAddress) => void;
}) {
  const up = (patch: Partial<OrderAddress>) => onChange({ ...address, ...patch });
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={address.fullName} onChange={(e) => up({ fullName: e.target.value })} placeholder="Full name" className={field} />
        <input value={address.phone} onChange={(e) => up({ phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} placeholder="Phone (10-digit)" inputMode="numeric" className={field} />
      </div>
      <input value={address.line1} onChange={(e) => up({ line1: e.target.value })} placeholder="Flat, House no., Building" className={field} />
      <input value={address.line2 ?? ""} onChange={(e) => up({ line2: e.target.value })} placeholder="Area, Street (optional)" className={field} />
      <div className="grid grid-cols-3 gap-3">
        <input value={address.pincode} onChange={(e) => up({ pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} placeholder="Pincode" inputMode="numeric" className={field} />
        <input value={address.city} onChange={(e) => up({ city: e.target.value })} placeholder="City" className={field} />
        <select value={address.state} onChange={(e) => up({ state: e.target.value })} className={field}>
          <option value="">State</option>
          {STATES.map((s) => (<option key={s}>{s}</option>))}
        </select>
      </div>
    </div>
  );
}

const field =
  "w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-brand focus:ring-2 focus:ring-brand/10";

function PrimaryButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full rounded-xl bg-brand py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark">
      {children}
    </button>
  );
}

function GhostButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="shrink-0 rounded-xl border border-neutral-300 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] transition hover:bg-neutral-50">
      {children}
    </button>
  );
}

function Row({ label, value, bold = false, green = false }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={bold ? "font-semibold" : "text-neutral-500"}>{label}</dt>
      <dd className={`${bold ? "font-display text-lg font-bold" : "font-medium"} ${green ? "text-emerald-700" : ""}`}>{value}</dd>
    </div>
  );
}
