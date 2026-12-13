import type { CategoryId } from "./categories";
import { getUser } from "./user";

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
  body = { ...body, style: getUser()?.style }; // how the user likes their facts (onboarding)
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

// Homepage: a new feed every time you open Home (and every 10 minutes while you stay).
// Each good feed is kept in this browser, per person; if Gemini fails (quota, outage) you get your own last feed back.
// Only someone who never got a feed yet sees the hand-written FALLBACK.
// One request at a time (React runs effects twice in dev).
export const HOME_FRESH = 10 * 60 * 1000;
const lastKey = () => `ftc-last-feed:${getUser()?.name ?? ""}`;
let pending: Promise<Feed> | null = null;
export function discover(interests: CategoryId[], taste: object): Promise<Feed> {
  pending ??= fetchFeed({ interests, taste })
    .then((f) => { localStorage.setItem(lastKey(), JSON.stringify(f)); return f; })
    .catch(() => JSON.parse(localStorage.getItem(lastKey()) ?? "null") ?? FALLBACK)
    .finally(() => { pending = null; });
  return pending;
}

// Explore: the next batch of 6 facts. Throws so the page can offer a retry.
// Each good batch is kept per person, so a failed first batch can show your last one instead (lastBatch).
// The AI takes a few seconds, so the batch after this one is asked for in the background (also from Home):
// opening Explore or asking for more shows it at once. ponytail: in memory only, a refresh waits once.
const batchKey = () => `ftc-last-explore:${getUser()?.name ?? ""}`;
let ahead: Promise<Feed> | null = null;
export function prefetchBatch(interests: CategoryId[], taste: object) {
  if (ahead) return;
  const p = fetchFeed({ kind: "feed", interests, taste });
  ahead = p;
  p.catch(() => { if (ahead === p) ahead = null; }); // failed: the next visit simply asks again
}
export function nextBatch(interests: CategoryId[], taste: object): Promise<Feed> {
  const now = ahead ?? fetchFeed({ kind: "feed", interests, taste });
  ahead = null;
  return now.then((f) => {
    localStorage.setItem(batchKey(), JSON.stringify(f));
    prefetchBatch(interests, taste);
    return f;
  });
}
export const lastBatch = (): Feed | null => JSON.parse(localStorage.getItem(batchKey()) ?? "null");

export type Answer = { category?: CategoryId; topic?: string; photo?: string; title?: string; text: string; options?: string[]; sources: { title: string; url: string }[] };

// Earlier questions and answers of the same chat, so a follow-up is answered in context.
export type Turn = { q: string; a: string };

// Same question in the same chat = one request (saves quota on re-renders and going back). Failed ones can be retried.
const asked = new Map<string, Promise<Answer>>();
export function askQuestion(question: string, history: Turn[] = []): Promise<Answer> {
  const key = JSON.stringify([history, question, getUser()?.style]);
  if (!asked.has(key)) asked.set(key, ask(question, history).catch((e) => { asked.delete(key); throw e; }));
  return asked.get(key)!;
}

// Calls our own server route (app/api/ask/route.ts), which talks to Gemini.
async function ask(question: string, history: Turn[]): Promise<Answer> {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: question, history, style: getUser()?.style }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}
