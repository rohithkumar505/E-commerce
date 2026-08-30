import type { Review } from "@/types/social";

const REVIEWS_KEY = "velvora_reviews";
const VOTES_KEY = "velvora_votes";
const QUESTIONS_KEY = "velvora_questions";
const EVENT = "velvora-social";

function emit() {
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeSocial(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(EVENT, listener);
  };
}

type ReviewMap = Record<string, Review[]>;
const EMPTY_MAP: ReviewMap = {};

const reviewCache: { raw: string | null; value: ReviewMap } = { raw: null, value: EMPTY_MAP };

function readMap<T>(key: string, cacheSlot: { raw: string | null; value: T }): T {
  if (typeof window === "undefined") return cacheSlot.value;
  const raw = localStorage.getItem(key);
  if (cacheSlot.raw === raw) return cacheSlot.value;
  let value: T;
  try {
    value = JSON.parse(raw ?? "{}") as T;
  } catch {
    value = {} as T;
  }
  cacheSlot.raw = raw;
  cacheSlot.value = value;
  return value;
}

function writeMap(key: string, value: unknown, cacheSlot: { raw: string | null; value: unknown }) {
  const raw = JSON.stringify(value);
  localStorage.setItem(key, raw);
  cacheSlot.raw = raw;
  cacheSlot.value = value;
  emit();
}

export function getUserReviews(): ReviewMap {
  return readMap(REVIEWS_KEY, reviewCache);
}

export function getServerUserReviews(): ReviewMap {
  return EMPTY_MAP;
}

export function addReview(productId: string, review: Omit<Review, "id" | "helpful" | "daysAgo">) {
  const map = { ...getUserReviews() };
  const list = map[productId] ? [...map[productId]] : [];
  list.unshift({ ...review, id: `user-${productId}-${Date.now().toString(36)}`, helpful: 0, daysAgo: 0 });
  map[productId] = list;
  writeMap(REVIEWS_KEY, map, reviewCache);
}

const voteCache: { raw: string | null; value: Record<string, boolean> } = { raw: null, value: {} };

export function getVotes(): Record<string, boolean> {
  return readMap(VOTES_KEY, voteCache);
}

export function getServerVotes(): Record<string, boolean> {
  return {};
}

export function toggleVote(reviewId: string) {
  const votes = { ...getVotes() };
  if (votes[reviewId]) delete votes[reviewId];
  else votes[reviewId] = true;
  writeMap(VOTES_KEY, votes, voteCache);
}

interface StoredQuestion {
  id: string;
  author: string;
  question: string;
  answer?: string;
  daysAgo: number;
}
type QuestionMap = Record<string, StoredQuestion[]>;

const questionCache: { raw: string | null; value: QuestionMap } = { raw: null, value: {} };

export function getUserQuestions(): QuestionMap {
  return readMap(QUESTIONS_KEY, questionCache);
}

export function getServerUserQuestions(): QuestionMap {
  return {};
}

export function addQuestion(productId: string, author: string, question: string) {
  const map = { ...getUserQuestions() };
  const list = map[productId] ? [...map[productId]] : [];
  list.unshift({
    id: `qu-${productId}-${Date.now().toString(36)}`,
    author,
    question,
    daysAgo: 0,
  });
  map[productId] = list;
  writeMap(QUESTIONS_KEY, map, questionCache);
}
