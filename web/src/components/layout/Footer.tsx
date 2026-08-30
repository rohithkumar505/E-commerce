import Link from "next/link";
import { BRAND_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { NewsletterForm } from "@/components/layout/NewsletterForm";

const COLUMNS: { title: string; links: string[] }[] = [
  {
    title: "Shop Men",
    links: ["T-Shirts & Shirts", "Jeans & Trousers", "Kurta Sets", "Hoodies & Jackets", "Sale"],
  },
  {
    title: "Shop Women",
    links: ["Dresses", "Kurtas & Suits", "Sarees", "Co-ord Sets", "Lehengas"],
  },
  {
    title: "Shop Kids",
    links: ["Boys Clothing", "Girls Clothing", "Baby (0–2 yrs)", "Ethnic Sets"],
  },
  {
    title: "Help & Info",
    links: ["Track Order", "Returns & Refunds", "Shipping Policy", "Contact Us"],
  },
];

const PAYMENTS = ["UPI", "Visa", "Mastercard", "RuPay", "Net Banking", "COD"];

function IconInstagram() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function IconX() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.7 3H21l-7.4 8.5L22.3 21h-6.8l-5.3-6.4L4.2 21H1l7.9-9.1L1.5 3h7l4.8 5.8L17.7 3zm-1.2 16h1.9L6.6 4.9H4.6L16.5 19z" />
    </svg>
  );
}

function IconYoutube() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.5v5l4.5-2.5L10 9.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 bg-ink text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 md:px-10">
        <div className="grid gap-10 border-b border-white/10 py-14 md:grid-cols-2">
          <div>
            <p className="font-display text-2xl font-bold text-paper">{BRAND_NAME}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-400">
              Ethnic to western, festive to everyday — fresh clothing drops for men,
              women and kids. Subscribe for early access to sales.
            </p>
            <div className="mt-6 max-w-md">
              <NewsletterForm />
            </div>
          </div>
          <div className="flex flex-col items-start gap-5 md:items-end">
            <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">Follow the drop</p>
            <div className="flex gap-3">
              {[IconInstagram, IconX, IconYoutube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="rounded-full border border-white/15 p-2.5 text-neutral-400 transition hover:border-brand hover:text-brand"
                >
                  <Icon />
                </a>
              ))}
            </div>
            <p className="text-xs text-neutral-500">{SUPPORT_EMAIL}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 py-12 md:grid-cols-5">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-paper">
                {col.title}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
                {col.links.map((link) => (
                  <li key={link}>
                    <Link href="#" className="transition hover:text-brand">
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-paper">
              We Accept
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PAYMENTS.map((pay) => (
                <span
                  key={pay}
                  className="rounded border border-white/15 px-2.5 py-1 text-[11px] font-medium text-neutral-300"
                >
                  {pay}
                </span>
              ))}
            </div>
            <p className="mt-6 text-[11px] leading-relaxed text-neutral-500">
              100% secure payments.
              <br />
              Easy 14-day returns on all orders.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-6 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
          <p>Made in India · Worn everywhere</p>
        </div>
      </div>
    </footer>
  );
}
