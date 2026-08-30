"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import { BRAND_NAME } from "@/lib/constants";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex flex-1 items-stretch justify-center bg-paper">
      <div className="grid w-full max-w-6xl overflow-hidden bg-white shadow-sm md:my-12 md:grid-cols-[1.1fr_1fr] md:rounded-3xl md:border md:border-neutral-200/70 md:shadow-[0_30px_80px_-40px_rgba(23,19,16,0.25)]">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand via-[#4f1229] to-ink p-12 text-white lg:flex">
          <p
            aria-hidden
            className="pointer-events-none absolute -bottom-10 -right-6 select-none font-display text-[220px] font-bold leading-none text-white/[0.06]"
          >
            V
          </p>
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/5" />

          <p className="font-display text-3xl font-bold tracking-wide">{BRAND_NAME}</p>

          <div className="relative">
            <p className="font-display text-4xl font-semibold leading-tight">
              Ethnic to western,
              <br />
              wear your story.
            </p>
            <div className="mt-9 space-y-3.5 text-sm text-neutral-200">
              {[
                "New ethnic & western drops every week",
                "Members-only early sale access",
                "Free shipping over ₹999 · 14-day returns",
              ].map((line) => (
                <p key={line} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px]">✓</span>
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-10 flex gap-8 border-t border-white/15 pt-6">
              {[
                ["500+", "Weekly styles"],
                ["4.8★", "Shopper rating"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl font-bold">{value}</p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-white/60">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs uppercase tracking-[0.28em] text-white/50">
            Est. 2026 · Made in India
          </p>
        </div>

        <div className="flex flex-col justify-center p-7 sm:p-12">
          <h1 className="font-display text-3xl font-bold md:text-[34px]">{title}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}

const fieldBase =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-neutral-400 focus:border-brand focus:ring-4 focus:ring-brand/10";

export const inputClass = fieldBase;

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={fieldBase} />;
}

export function PasswordField(props: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${fieldBase} pr-16`} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[11px] font-semibold tracking-wide text-neutral-400 transition hover:text-brand"
      >
        {show ? "HIDE" : "SHOW"}
      </button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.7l6.2 5.2C41.4 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.05 12.54c-.03-2.87 2.34-4.25 2.45-4.32-1.34-1.96-3.42-2.23-4.16-2.26-1.77-.18-3.45 1.04-4.35 1.04-.9 0-2.28-1.02-3.75-.99-1.93.03-3.71 1.12-4.7 2.85-2 3.47-.51 8.61 1.44 11.43.95 1.38 2.09 2.93 3.58 2.88 1.44-.06 1.98-.93 3.72-.93s2.22.93 3.74.9c1.55-.03 2.53-1.41 3.47-2.79 1.1-1.6 1.55-3.16 1.58-3.24-.04-.02-3.02-1.16-3.02-4.57zM14.16 4.1c.79-.96 1.33-2.29 1.18-3.62-1.14.05-2.53.76-3.35 1.72-.73.85-1.38 2.21-1.21 3.51 1.28.1 2.59-.65 3.38-1.61z" />
    </svg>
  );
}

export function SocialButtons({ onNotice }: { onNotice: () => void }) {
  return (
    <>
      <div className="my-7 flex items-center gap-3 text-xs uppercase tracking-wider text-neutral-400">
        <span className="h-px flex-1 bg-neutral-200" /> or{" "}
        <span className="h-px flex-1 bg-neutral-200" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Google", Icon: GoogleIcon },
          { label: "Apple", Icon: AppleIcon },
        ].map(({ label, Icon }) => (
          <button
            key={label}
            type="button"
            onClick={onNotice}
            className="flex items-center justify-center gap-2.5 rounded-xl border border-neutral-300 py-3 text-sm font-medium transition hover:border-neutral-400 hover:bg-neutral-50"
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>
  );
}

export function FormSuccess({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>
  );
}

export function TrustNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-neutral-400">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z" />
      </svg>
      {children ?? "Protected by 256-bit encryption · Your data stays private"}
    </p>
  );
}

export const buttonPrimary =
  "w-full rounded-xl bg-brand py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-white shadow-lg shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

/** Legacy aliases used by account pages. */
export const buttonClass = buttonPrimary;
