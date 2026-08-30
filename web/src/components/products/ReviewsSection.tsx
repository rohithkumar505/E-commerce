"use client";

import { useSyncExternalStore, useState } from "react";
import type { Product } from "@/types/product";
import { StarRating } from "@/components/products/StarRating";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  addQuestion,
  addReview,
  getServerUserQuestions,
  getServerUserReviews,
  getServerVotes,
  getUserQuestions,
  getUserReviews,
  getVotes,
  subscribeSocial,
  toggleVote,
} from "@/lib/reviews-store";
import { distribution, fmtAge, seededQuestions, seededReviews } from "@/lib/reviews";

export function ReviewsSection({ product }: { product: Product }) {
  const { user } = useAuth();
  const stored = useSyncExternalStore(subscribeSocial, getUserReviews, getServerUserReviews);
  const votes = useSyncExternalStore(subscribeSocial, getVotes, getServerVotes);
  const questions = useSyncExternalStore(subscribeSocial, getUserQuestions, getServerUserQuestions);

  const [expanded, setExpanded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [askInput, setAskInput] = useState("");
  const [asked, setAsked] = useState(false);

  const userReviews = stored[product.id] ?? [];
  const allReviews = [...userReviews, ...seededReviews(product)];
  const bars = distribution(allReviews, product);
  const visible = expanded ? allReviews : allReviews.slice(0, 4);

  const userQs = questions[product.id] ?? [];
  const allQuestions = [...userQs, ...seededQuestions(product)];

  const [isVerifiedBuyer] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      const orders = JSON.parse(localStorage.getItem("velvora_orders") ?? "[]") as {
        items: { productId: string }[];
      }[];
      return orders.some((o) => o.items.some((i) => i.productId === product.id));
    } catch {
      return false;
    }
  });

  function submit() {
    setError(null);
    if (rating === 0) return setError("Tap to select a star rating.");
    if (title.trim().length < 3) return setError("Add a short headline for your review.");
    if (body.trim().length < 15) return setError("Tell us a bit more — at least 15 characters.");
    addReview(product.id, {
      author: user?.name ?? "You",
      rating,
      title: title.trim(),
      body: body.trim(),
      verified: isVerifiedBuyer,
    });
    setShowForm(false);
    setRating(0);
    setTitle("");
    setBody("");
  }

  return (
    <section id="reviews" className="mt-20">
      <h2 className="font-display text-2xl font-bold md:text-3xl">Ratings & Reviews</h2>

      <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr]">
        <div>
          <div className="rounded-2xl border border-neutral-200 p-6 text-center">
            <p className="font-display text-5xl font-bold">{product.rating.toFixed(1)}</p>
            <div className="mt-2 flex justify-center">
              <StarRating rating={product.rating} size={16} />
            </div>
            <p className="mt-1.5 text-xs text-neutral-400">
              {product.reviewCount.toLocaleString("en-IN")} verified ratings
            </p>

            <div className="mt-5 space-y-1.5 text-left">
              {[5, 4, 3, 2, 1].map((star, idx) => (
                <div key={star} className="flex items-center gap-2">
                  <span className="w-3 text-[11px] font-medium text-neutral-500">{star}</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" className="fill-gold shrink-0">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${bars[idx]}%` }} />
                  </div>
                  <span className="w-8 text-right text-[10px] text-neutral-400">{bars[idx]}%</span>
                </div>
              ))}
            </div>

            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-6 w-full rounded-lg border border-brand py-2.5 text-xs font-semibold uppercase tracking-wider text-brand transition hover:bg-brand hover:text-white"
              >
                Write a Review
              </button>
            )}
            {isVerifiedBuyer && !showForm && (
              <p className="mt-2 text-[10px] uppercase tracking-wider text-emerald-600">
                ✓ You bought this — your review gets a verified badge
              </p>
            )}
          </div>
        </div>

        <div>
          {showForm && (
            <div className="mb-6 rounded-2xl border border-brand/30 bg-paper p-5 animate-rise">
              <p className="text-sm font-semibold">Share your experience</p>
              {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
              <div className="mt-3 flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="transition hover:scale-110"
                  >
                    <svg
                      width="26"
                      height="26"
                      viewBox="0 0 24 24"
                      className={star <= rating ? "fill-gold" : "fill-neutral-200"}
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </button>
                ))}
                <span className="ml-2 text-xs text-neutral-400">
                  {["", "Poor", "Fair", "Good", "Great", "Love it"][rating]}
                </span>
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Headline — e.g. 'Perfect festive fit'"
                className="mt-3 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              />
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="How was the fabric, fit and colour? Minimum 15 characters."
                rows={3}
                className="mt-3 w-full resize-none rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              />
              <div className="mt-3 flex gap-2.5">
                <button
                  onClick={submit}
                  className="rounded-lg bg-brand px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
                >
                  Submit Review
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-neutral-300 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:bg-neutral-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <ul className="space-y-5">
            {visible.map((review) => {
              const voted = !!votes[review.id];
              return (
                <li key={review.id} className="border-b border-neutral-100 pb-5 last:border-none">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-[11px] font-bold text-brand">
                      {review.author.slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-medium">
                        {review.author}
                        {review.verified && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            ✓ Verified Purchase
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-neutral-400">{fmtAge(review.daysAgo)}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <StarRating rating={review.rating} size={13} />
                    <p className="text-sm font-semibold">{review.title}</p>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600">{review.body}</p>
                  <button
                    onClick={() => toggleVote(review.id)}
                    className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                      voted ? "border-brand text-brand" : "border-neutral-200 text-neutral-500 hover:border-neutral-400"
                    }`}
                  >
                    👍 Helpful ({review.helpful + (voted ? 1 : 0)})
                  </button>
                </li>
              );
            })}
          </ul>

          {allReviews.length > 4 && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="mt-4 text-xs font-semibold uppercase tracking-wider text-brand hover:underline"
            >
              {expanded ? "Show less" : `Read all ${allReviews.length} reviews`}
            </button>
          )}
        </div>
      </div>

      <div className="mt-12 border-t border-neutral-100 pt-10">
        <h3 className="font-display text-xl font-bold">Questions & Answers</h3>
        <div className="mt-5 space-y-5">
          {allQuestions.map((q) => (
            <div key={q.id} className="rounded-xl border border-neutral-200 p-4">
              <p className="text-sm">
                <span className="mr-2 rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neutral-500">Q</span>
                {q.question}
              </p>
              {q.answer ? (
                <p className="mt-2 pl-7 text-sm leading-relaxed text-neutral-600">
                  <span className="mr-2 rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">A</span>
                  {q.answer}
                  <span className="ml-2 text-[11px] text-neutral-400">— Velvora Team · {fmtAge(Math.max(q.daysAgo - 1, 0))}</span>
                </p>
              ) : (
                <p className="mt-2 pl-7 text-xs italic text-orange-600">Awaiting answer from Velvora Team</p>
              )}
              <p className="mt-1.5 pl-7 text-[11px] text-neutral-400">
                Asked by {q.author} · {fmtAge(q.daysAgo)}
              </p>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (askInput.trim().length < 8) return;
            addQuestion(product.id, user?.name ?? "You", askInput.trim());
            setAskInput("");
            setAsked(true);
          }}
          className="mt-5 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            value={askInput}
            onChange={(e) => setAskInput(e.target.value)}
            placeholder={asked ? "Question posted! Ask another…" : "Have a question about this product?"}
            className="flex-1 rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-paper hover:bg-neutral-700"
          >
            Ask Question
          </button>
        </form>
      </div>
    </section>
  );
}

