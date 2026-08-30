"use client";

import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    setDone(true);
  }

  if (done) {
    return (
      <p className="rounded-md bg-white/10 px-4 py-3 text-sm text-paper">
        You&apos;re in! Look out for new drops and early sale access.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex overflow-hidden rounded-md bg-white/10 p-1">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email address"
        className="w-full bg-transparent px-3 py-2 text-sm text-paper outline-none placeholder:text-neutral-400"
      />
      <button
        type="submit"
        className="shrink-0 rounded bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-brand-dark"
      >
        Subscribe
      </button>
    </form>
  );
}
