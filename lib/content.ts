import type { CategoryId } from "./categories";

// Placeholder art, shown until a card's Unsplash photo loads (app/Photo.tsx) or when there is none.
export const ART = "/octopus.jpg";

export type Feed = {
  facts: { category: CategoryId; text: string; minutes: number; photo?: string }[]; // photo = Unsplash search
  topics: { category: CategoryId; title: string }[];
  suggestions: { category: CategoryId; text: string }[];
  ai: boolean;
};

// Hand-written fallback, shown only if Gemini is unavailable so the homepage is never empty.
export const FALLBACK: Feed = {
  ai: false,
  facts: [
    { category: "nature", text: "An octopus has three hearts.", minutes: 1, photo: "octopus" },
    { category: "science", text: "A day on Venus is longer than its year.", minutes: 1, photo: "planet venus" },
    { category: "mind", text: "Your brain uses around 20% of your body's energy.", minutes: 1, photo: "human brain" },
  ],
  topics: [
    { category: "nature", title: "A selection of Nature & Wildlife topics" },
    { category: "science", title: "A selection of Science & Space topics" },
    { category: "art", title: "A selection of Art & Culture topics" },
    { category: "everyday", title: "A selection of Everyday Wonders topics" },
  ],
  suggestions: [
    { category: "history", text: "What was life like in the Early Modern Period?" },
    { category: "art", text: "How did jazz begin?" },
    { category: "tech", text: "Who invented the first lamps?" },
  ],
};

// What this browser has already been shown, so Gemini doesn't repeat it.
const SEEN_KEY = "ftc-seen";
const getSeen = (): string[] => JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
function remember(feed: Feed) {
  if (!feed.ai) return; // sample content doesn't count
  const items = [...feed.facts.map((f) => f.text), ...feed.topics.map((t) => t.title), ...feed.suggestions.map((s) => s.text)];
  localStorage.setItem(SEEN_KEY, JSON.stringify([...getSeen(), ...items].slice(-150)));
}

// The page loader (app/Loader.tsx) draws one C in 1.4s. A quick answer (often an error) waits until the C is fully drawn,
// so the loader never flashes as a dot and vanishes.
const ONE_C = 1300;
async function fetchFeed(body: object): Promise<Feed> {
  const drawn = new Promise((r) => setTimeout(r, ONE_C));
  try { return await getFeed(body); } finally { await drawn; }
}
async function getFeed(body: object): Promise<Feed> {
  const res = await fetch("/api/discover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, seen: getSeen() }),
  });
  const data = await res.json();
  if (!res.ok || !data.facts?.length) throw new Error(data.error ?? "We couldn’t load more facts.");
  const feed: Feed = { ...data, ai: data.ai ?? true };
  remember(feed);
  return feed;
}

// Homepage. One request at a time (React runs effects twice in dev); falls back to sample content on any error.
// The AI feed is kept in memory: going back to Home reuses it, a page refresh or 10 minutes get a new one.
// Kept per set of interests, so a profile change (or another account) gets its own feed.
export const HOME_FRESH = 10 * 60 * 1000;
let kept: { feed: Feed; at: number; for: string } | null = null;
let pending: Promise<Feed> | null = null;
export function discover(interests: CategoryId[], taste: object): Promise<Feed> {
  const forKey = JSON.stringify(interests);
  if (kept && kept.for === forKey && Date.now() - kept.at < HOME_FRESH) return Promise.resolve(kept.feed);
  const at = Date.now(); // counted from the request, so the 10-minute timer on Home always finds it stale
  pending ??= fetchFeed({ interests, taste })
    .then((f) => { kept = { feed: f, at, for: forKey }; return f; })
    .catch(() => FALLBACK).finally(() => { pending = null; });
  return pending;
}

// Explore: the next batch of 6 facts. Throws so the page can offer a retry.
export const nextBatch = (interests: CategoryId[], taste: object) => fetchFeed({ kind: "feed", interests, taste });

export type Answer = { category?: CategoryId; topic?: string; title?: string; text: string; sources: { title: string; url: string }[] };

// Earlier questions and answers of the same chat, so a follow-up is answered in context.
export type Turn = { q: string; a: string };

// Same question in the same chat = one request (saves quota on re-renders and going back). Failed ones can be retried.
const asked = new Map<string, Promise<Answer>>();
export function askQuestion(question: string, history: Turn[] = []): Promise<Answer> {
  const key = JSON.stringify([history, question]);
  if (!asked.has(key)) asked.set(key, ask(question, history).catch((e) => { asked.delete(key); throw e; }));
  return asked.get(key)!;
}

// Calls our own server route (app/api/ask/route.ts), which talks to Gemini.
async function ask(question: string, history: Turn[]): Promise<Answer> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: question, history }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}
