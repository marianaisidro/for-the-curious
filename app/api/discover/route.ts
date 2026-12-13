import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { FALLBACK } from "@/lib/content";
import { AI_OFF, errorResponse, gemini } from "@/lib/gemini";

const IDS = CATEGORIES.map((c) => c.id) as CategoryId[];
const label = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!.label;

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
// n categories, as varied as the pool allows (repeats only when the pool is smaller than n).
// With weights, heavier categories tend to come first and fill the extra slots more often.
const draw = (n: number, pool: CategoryId[], weight?: (id: CategoryId) => number) => {
  const w = (id: CategoryId) => (weight ? weight(id) : 1);
  const p = pool.length ? pool : IDS;
  // Weighted shuffle: each category gets a random key skewed by its weight (Efraimidis–Spirakis).
  const s = p.map((id) => ({ id, k: Math.random() ** (1 / w(id)) })).sort((a, b) => b.k - a.k).map((x) => x.id);
  if (!weight) return Array.from({ length: n }, (_, i) => s[i % s.length]);
  const total = s.reduce((t, id) => t + w(id), 0);
  const pick = () => { let r = Math.random() * total; return s.find((id) => (r -= w(id)) < 0) ?? s[0]; };
  return shuffle([...s.slice(0, n), ...Array.from({ length: Math.max(0, n - s.length) }, pick)]);
};

const SYSTEM = `You write content for "For the Curious", an app for curious people with a few free minutes.
Write in English. Only use well-established facts that reputable sources (encyclopedias, museums, scientific bodies) agree on. Nothing invented.
Avoid popular trivia that has been debunked or is disputed (for example the QWERTY "slow typists down" story). If you are not sure a fact is true, pick a different one.
Prefer surprising, lesser-known things over famous trivia, and vary eras, places and scales.
Never repeat or closely paraphrase anything in the "already shown" list.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    facts: { type: "ARRAY", items: { type: "OBJECT", properties: { text: { type: "STRING" }, minutes: { type: "INTEGER" }, photo: { type: "STRING" } }, required: ["text", "minutes", "photo"] } },
    topics: { type: "ARRAY", items: { type: "OBJECT", properties: { title: { type: "STRING" } }, required: ["title"] } },
    suggestions: { type: "ARRAY", items: { type: "OBJECT", properties: { text: { type: "STRING" } }, required: ["text"] } },
  },
  required: ["facts", "topics", "suggestions"],
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

// Design-mode feed items (AI_OFF=1), with varied lengths to test the layout.
const SAMPLES = [
  "An octopus has three hearts.",
  "A day on Venus is longer than its year.",
  "Your brain uses around 20% of your body's energy, even though it is only about 2% of your body weight.",
  "Properly stored honey can stay edible for a very long time.",
];

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const feed = body.kind === "feed"; // Explore feed: 6 facts (fewer Gemini tokens per request). Otherwise: the homepage.
  if (AI_OFF) return Response.json(feed
    ? { ai: false, facts: IDS.slice(0, 6).map((category, i) => ({ category, text: SAMPLES[i % SAMPLES.length], minutes: 1 })), topics: [], suggestions: [] }
    : FALLBACK);
  const interests = (Array.isArray(body.interests) ? body.interests : []).filter((i: string) => IDS.includes(i as CategoryId)) as CategoryId[];
  const seen = (Array.isArray(body.seen) ? body.seen : []).filter((s: unknown) => typeof s === "string").slice(-150).map((s: string) => s.slice(0, 200));
  // Taste from Explore (open +1, question +2, like +3, pass -3): positive = preferred, and the higher the more often.
  // -9 or less (about three passes) = stop preferring it.
  const taste = body.taste && typeof body.taste === "object" ? body.taste : {};
  const score = (id: CategoryId) => Number(taste[id]) || 0;

  // Preferred = interests + liked categories. Always mix in others so discovery isn't a bubble.
  const preferred = [...new Set([...interests, ...IDS.filter((i) => score(i) > 0)])].filter((i) => score(i) > -9);
  const others = IDS.filter((i) => !preferred.includes(i) && score(i) > -9);
  const weight = (i: CategoryId) => (interests.includes(i) ? 3 : 0) + Math.max(1, score(i)); // a picked interest counts like one like; draw() falls back to all if empty
  const plan = feed
    ? { facts: preferred.length ? shuffle([...draw(4, preferred, weight), ...draw(2, others)]) : draw(6, IDS), topics: [] as CategoryId[], suggestions: [] as CategoryId[] }
    : preferred.length
      ? { facts: [...draw(2, preferred, weight), ...draw(1, others)], topics: [...shuffle(preferred), ...shuffle(others)].slice(0, 4), suggestions: [...draw(2, preferred, weight), ...draw(1, others)] }
      : { facts: draw(3, IDS), topics: draw(4, IDS), suggestions: draw(3, IDS) };

  const list = (cats: CategoryId[]) => (cats.length ? `, one per category in this order: ${cats.map(label).join("; ")}` : " (return an empty array)");
  const prompt = `Create:
facts: ${plan.facts.length} one-sentence fun facts (max 110 characters each, "minutes" = 1 to 3 to read more, "photo" = 1 to 3 plain English words to find a stock photo of what the fact is about)${list(plan.facts)}.
topics: ${plan.topics.length} short, intriguing topic titles to explore (max 45 characters, not a question)${list(plan.topics)}.
suggestions: ${plan.suggestions.length} curious questions someone might ask (max 60 characters)${list(plan.suggestions)}.
Already shown (do not repeat):
${seen.length ? seen.map((s: string) => `- ${s}`).join("\n") : "(nothing yet)"}`;

  try {
    const { text } = await gemini({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: SCHEMA, temperature: 0.9, thinkingConfig: { thinkingLevel: "minimal" } },
    }, "gemini-3.5-flash"); // the bigger model invents fewer "facts" than flash-lite
    const out = JSON.parse(text);
    // Belt and braces: drop anything already shown, even if the model ignored the instruction.
    const shown = new Set(seen.map(norm));
    const fresh = (s: string) => typeof s === "string" && s.trim() && !shown.has(norm(s));
    return Response.json({
      facts: plan.facts.map((category, i) => ({ category, text: out.facts?.[i]?.text, minutes: Math.min(3, Math.max(1, out.facts?.[i]?.minutes || 1)), photo: String(out.facts?.[i]?.photo ?? "").slice(0, 60) || undefined })).filter((f) => fresh(f.text)),
      topics: plan.topics.map((category, i) => ({ category, title: out.topics?.[i]?.title })).filter((t) => fresh(t.title)),
      suggestions: plan.suggestions.map((category, i) => ({ category, text: out.suggestions?.[i]?.text })).filter((s) => fresh(s.text)),
    });
  } catch (e) {
    if (e instanceof SyntaxError) return Response.json({ error: "Something went wrong. Please try again." }, { status: 502 });
    return errorResponse(e);
  }
}
