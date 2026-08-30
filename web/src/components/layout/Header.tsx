"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BRAND_NAME, CATEGORY_NAV } from "@/lib/constants";
import { useAuth } from "@/components/providers/AuthProvider";
import { SearchBox } from "@/components/search/SearchBox";
import {
  getServerWishlist,
  getWishlist,
  subscribeWishlist,
} from "@/lib/wishlist-store";
import {
  cartCount,
  getCart,
  getServerCart,
  subscribeCart,
} from "@/lib/cart-store";

const ANNOUNCEMENTS = [
  "End of Season Sale — Flat 30–60% OFF sitewide",
  "New Ethnic Drop: Kurta sets, Sarees & Lehengas are here",
  "Free shipping on orders above ₹999 · 14-day easy returns",
];

function IconUser() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.3 3.6-5.5 8-5.5s8 2.2 8 5.5" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21C7 16.5 3.5 13.2 3.5 9.3 3.5 6.4 5.7 4.5 8.1 4.5c1.6 0 3 .8 3.9 2.1.9-1.3 2.3-2.1 3.9-2.1 2.4 0 4.6 1.9 4.6 4.8 0 3.9-3.5 7.2-8.5 11.7z" />
    </svg>
  );
}

function IconBag() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8h12l1 13H5L6 8z" />
      <path d="M9 10V6a3 3 0 0 1 6 0v4" />
    </svg>
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const wishlist = useSyncExternalStore(subscribeWishlist, getWishlist, getServerWishlist);
  const cartItems = useSyncExternalStore(subscribeCart, getCart, getServerCart);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setTick((t) => (t + 1) % ANNOUNCEMENTS.length), 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? "shadow-[0_10px_40px_-18px_rgba(23,19,16,0.25)]" : ""}`}>
      <div className="bg-ink px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-paper/90">
        <span key={tick} className="inline-block animate-[fadein_0.5s_ease]">
          {ANNOUNCEMENTS[tick]}
        </span>
      </div>

      <div className="flex items-center gap-5 border-b border-neutral-200 bg-white px-4 py-3 md:gap-8 md:px-10">
        <Link href="/" className="group shrink-0">
          <span className="font-display text-[27px] font-bold leading-none tracking-wide text-brand transition-colors group-hover:text-brand-dark md:text-[29px]">
            {BRAND_NAME}
          </span>
          <span className="mt-0.5 block text-center font-sans text-[8px] font-semibold uppercase not-italic tracking-[0.42em] text-neutral-400">
            Clothing
          </span>
        </Link>

        <div className="ml-auto hidden w-full max-w-xl md:flex lg:ml-14">
          <SearchBox />
        </div>

        <nav className="ml-auto flex shrink-0 items-center gap-4 text-sm md:ml-0 md:gap-6">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full py-1 transition hover:text-brand"
            >
              <IconUser />
              <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : "Login"}</span>
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-3 w-60 animate-rise rounded-xl border border-neutral-100 bg-white py-2 shadow-xl shadow-neutral-900/10">
                {user ? (
                  <>
                    <div className="border-b border-neutral-100 px-4 pb-3 pt-1">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-neutral-400">{user.email}</p>
                    </div>
                    <Link href="/account" className="block px-4 py-2.5 text-sm transition hover:bg-paper hover:pl-5" onClick={() => setMenuOpen(false)}>
                      My Account
                    </Link>
                    <Link href="/account/orders" className="block px-4 py-2.5 text-sm transition hover:bg-paper hover:pl-5" onClick={() => setMenuOpen(false)}>
                      My Orders
                    </Link>
                    {(user.role === "admin" || user.role === "superadmin") && (
                      <Link href="/admin" className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-paper hover:pl-5" onClick={() => setMenuOpen(false)}>
                        Seller Panel ↗
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                      }}
                      className="w-full border-t border-neutral-100 px-4 py-2.5 text-left text-sm text-red-700 transition hover:bg-red-50 hover:pl-5"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <p className="px-4 pb-2 pt-2 text-xs leading-relaxed text-neutral-400">
                      Sign in to access your wishlist & orders
                    </p>
                    <Link href="/login" className="mx-3 mb-2 block rounded-lg bg-brand px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-brand-dark" onClick={() => setMenuOpen(false)}>
                      Login / Sign up
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <Link href="/wishlist" className="relative hidden transition hover:text-brand sm:block" aria-label="Wishlist">
            <IconHeart />
            <Badge count={wishlist.length} />
          </Link>

          <Link href="/cart" className="relative transition hover:text-brand" aria-label="Cart">
            <IconBag />
            <Badge count={cartCount(cartItems)} />
          </Link>
        </nav>
      </div>

      <nav className="relative hidden items-stretch justify-center gap-10 border-b border-neutral-200 bg-white px-10 text-[13px] font-medium uppercase tracking-[0.14em] lg:flex">
        {CATEGORY_NAV.map((cat) => (
          <div key={cat.label} className="group static">
            <Link
              href={cat.href}
              className="relative flex items-center py-4 text-neutral-800 transition group-hover:text-brand"
            >
              {cat.label}
              <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
            <div className="invisible absolute inset-x-0 top-full opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
              <div className="border-b border-neutral-200 bg-white shadow-[0_24px_48px_-24px_rgba(23,19,16,0.25)]">
                <div className="mx-auto grid max-w-7xl grid-cols-3 gap-x-12 px-10 py-9">
                  {cat.columns.map((col) => (
                    <div key={col.title}>
                      <p className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-brand">
                        <span className="h-px w-4 bg-brand" />
                        {col.title}
                      </p>
                      <ul className="space-y-2.5">
                        {col.items.map((item) => {
                          const href =
                            item === "Sale"
                              ? "/#sale"
                              : item === "New Arrivals"
                                ? `${cat.href}?sort=newest`
                                : `${cat.href}?sub=${encodeURIComponent(item.toLowerCase())}`;
                          return (
                            <li key={item}>
                              <Link
                                href={href}
                                className={`group/item inline-flex items-center gap-1.5 text-[13px] normal-case tracking-normal transition ${
                                  item === "Sale"
                                    ? "font-semibold text-red-600"
                                    : "text-neutral-600 hover:text-ink"
                                }`}
                              >
                                <span className="h-px w-0 bg-brand transition-all duration-200 group-hover/item:w-3" />
                                {item}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="border-t border-neutral-100 bg-paper px-10 py-3 text-center text-[11px] uppercase tracking-[0.22em] text-neutral-500">
                  Free shipping over ₹999 · 14-day returns · {BRAND_NAME} members get early sale access
                </div>
              </div>
            </div>
          </div>
        ))}
        <Link href="#sale" className="relative flex items-center py-4 font-semibold text-red-600 transition hover:text-red-700">
          Sale
          <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-red-600 transition-transform duration-300 hover:scale-x-100" />
        </Link>
      </nav>

      <nav className="flex items-center gap-6 overflow-x-auto border-b border-neutral-200 bg-white px-4 py-3 text-xs font-medium uppercase tracking-wider lg:hidden">
        {[...CATEGORY_NAV.map((c) => ({ label: c.label, href: c.href })), { label: "Sale", href: "#sale" }].map((item) => (
          <Link key={item.label} href={item.href} className={`whitespace-nowrap ${item.label === "Sale" ? "font-semibold text-red-600" : "text-neutral-700"}`}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function Badge({ count }: { count: number }) {
  return (
    <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold leading-none text-white">
      {count}
    </span>
  );
}
