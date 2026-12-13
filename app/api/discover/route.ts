import { CATEGORIES, type CategoryId } from "@/lib/categories";
import { FALLBACK } from "@/lib/content";
import { AI_OFF, errorResponse, gemini, styleOf } from "@/lib/gemini";

const IDS = CATEGORIES.map((c) => c.id) as CategoryId[];
const label = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)!.label;

// n categories, picked at random in proportion to their weight (a category can come up more than once).
const draw = (n: number, weight: (id: CategoryId) => number) => {
  const pool = IDS.filter((id) => weight(id) > 0);
  if (!pool.length) return draw(n, () => 1); // everything passed on: start over with all categories
  const total = pool.reduce((t, id) => t + weight(id), 0);
  return Array.from({ length: n }, () => { let r = Math.random() * total; return pool.find((id) => (r -= weight(id)) < 0) ?? pool[0]; });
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
  // Taste from Explore (open +1, question +2, like +3, pass -3).
  const taste = body.taste && typeof body.taste === "object" ? body.taste : {};
  const score = (id: CategoryId) => Number(taste[id]) || 0;

  // The categories the user picked come up most. Others appear now and then, more as the user shows interest
  // (save +3, question +2, open +1) and not at all after a "Not for me" outweighs it.
  // Fresh account with 2 picks: about 1 card in 8 from other categories.
  const weight = (i: CategoryId) => (interests.includes(i) ? Math.max(1, 10 + score(i)) : Math.max(0, 0.5 + score(i)));
  const plan = feed
    ? { facts: draw(6, weight), topics: [] as CategoryId[], suggestions: [] as CategoryId[] }
    : { facts: draw(3, weight), topics: draw(4, weight), suggestions: draw(3, weight) };

  const list = (cats: CategoryId[]) => (cats.length ? `, one per category in this order: ${cats.map(label).join("; ")}` : " (return an empty array)");
  // How the user likes their facts (onboarding): quick = shorter and simpler, deep = a precise detail in each.
  const s = styleOf(body.style);
  const tone = s === "quick" ? "Keep every text short and easy to read, in everyday words." : s === "deep" ? "Give each fact a precise, specific detail (a number, a name, a date) when one is well established." : "";
  const prompt = `${tone}
Create:
facts: ${plan.facts.length} one-sentence fun facts (max ${s === "quick" ? 80 : 110} characters each, "minutes" = 1 to 3 to read more, "photo" = 1 to 3 plain English words to find a stock photo of what the fact is about)${list(plan.facts)}.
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
