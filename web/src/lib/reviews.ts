import type { Product } from "@/types/product";
import type { Question, Review } from "@/types/social";

function hash(str: string): number {
  let h = 7;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

const NAMES = [
  "Aarav S.", "Priya M.", "Ishita K.", "Rohan V.", "Sneha T.",
  "Kabir N.", "Ananya R.", "Vikram P.", "Meera J.", "Aditya G.",
  "Naina D.", "Arjun B.",
];

const FIVE: [string, string][] = [
  ["Worth every rupee", "Fabric quality is genuinely premium and the fit is exactly as described. Second order from Velvora and they never disappoint."],
  ["Beautiful piece", "Got so many compliments the first day itself. Stitching is neat, colours are rich, packaging felt luxury."],
  ["Exceeded expectations", "Was skeptical about ordering clothes online but this changed my mind. Fits perfectly and feels expensive."],
];

const FOUR: [string, string][] = [
  ["Great buy", "Really good quality for this price. Delivery was quick. Would have loved one more colour option."],
  ["Very happy", "Nice fabric and clean finishing. Slightly loose on me but that is how I like it anyway."],
  ["Good product", "Exactly like the pictures. Took one star off because delivery took a day more than promised."],
];

const THREE: [string, string][] = [
  ["Decent for the price", "Quality is okay, not wow. Runs slightly large so consider sizing down if you are between sizes."],
  ["Fine, not amazing", "Product matches photos but the material feels thinner than expected. Still wearable daily."],
];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

export function seededReviews(product: Product): Review[] {
  const h = hash(product.id);
  const count = 3 + (h % 3);
  const reviews: Review[] = [];
  for (let i = 0; i < count; i++) {
    const s = hash(`${product.id}-${i}`);
    const drift = (s % 10) / 10 - 0.35;
    const rating = Math.max(3, Math.min(5, Math.round(product.rating + drift)));
    const pool = rating >= 5 ? FIVE : rating === 4 ? FOUR : THREE;
    const [title, body] = pick(pool, s >> 2);
    reviews.push({
      id: `seed-${product.id}-${i}`,
      author: pick(NAMES, s >> 4),
      rating,
      title,
      body,
      verified: (s & 1) === 1,
      helpful: 2 + ((s >> 6) % 38),
      daysAgo: 3 + i * 9 + (s % 7),
    });
  }
  return reviews;
}

export function seededQuestions(product: Product): Question[] {
  const pool: [string, string][] = [
    ["Does it shrink after wash?", "No, we pre-wash all fabrics. Follow the care label and it stays true to size."],
    ["Is this true to size?", `The ${product.fit.toLowerCase()} fit runs true to size. If you prefer a relaxed look, go one size up.`],
    ["What is the return window?", "Easy 14-day returns with free doorstep pickup — no questions asked."],
  ];
  const h = hash(`q-${product.id}`);
  return [pool[h % 3], pool[(h + 1) % 3]].map(([question, answer], i) => ({
    id: `qseed-${product.id}-${i}`,
    author: pick(NAMES, h + i),
    question,
    answer,
    daysAgo: 12 + i * 15,
  }));
}

export function distribution(reviews: Review[], product: Product): number[] {
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : product.rating;
  const shift = (avg - 4.5) * 18;
  let bars = [
    clamp(58 + shift),
    clamp(26 + shift * 0.4),
    clamp(11 - shift * 0.2),
    clamp(4 - shift * 0.12),
    clamp(1 - shift * 0.08),
  ];
  const sum = bars.reduce((a, b) => a + b, 0);
  bars = bars.map((b) => Math.round((b / sum) * 100));
  bars[0] += 100 - bars.reduce((a, b) => a + b, 0);
  return bars.reverse();
}

function clamp(n: number): number {
  return Math.max(1, n);
}

export function fmtAge(daysAgo: number): string {
  if (daysAgo <= 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo < 7) return `${daysAgo} days ago`;
  if (daysAgo < 30) return `${Math.floor(daysAgo / 7)} week${daysAgo >= 14 ? "s" : ""} ago`;
  return `${Math.floor(daysAgo / 30)} month${daysAgo >= 60 ? "s" : ""} ago`;
}
