import { AI_OFF, errorResponse, gemini } from "@/lib/gemini";
import { CATEGORIES } from "@/lib/categories";

const IDS: string[] = CATEGORIES.map((c) => c.id);

const SYSTEM = `You are "For the Curious", a companion for curious people with a few free minutes.
Answer in English, in 80 to 150 words of plain text (no markdown, no lists).
Open with the most surprising or interesting point, then explain simply.
Be accurate. Never invent facts, names, numbers or sources. If something is uncertain or debated, say so.
Start with a line "Category: <one of ${IDS.join(", ")}>" for the closest topic,
then a line "Topic: <2 to 6 words naming what the question is about>".
If a short title helps, put it alone on the next line as "Title: <up to 6 words>", then the answer.
In a follow-up, answer the latest question itself, directly. Earlier messages are only context: do not repeat or retell them.`;

export async function POST(req: Request) {
  const { q, history = [] } = await req.json().catch(() => ({}));
  if (typeof q !== "string" || !q.trim() || q.length > 500)
    return Response.json({ error: "Please ask a question (up to 500 characters)." }, { status: 400 });
  // Earlier turns of the same chat: a few short question/answer pairs, nothing else.
  const okHistory = Array.isArray(history) && history.length <= 10 && history.every((h) =>
    typeof h?.q === "string" && typeof h?.a === "string" && h.q.length <= 500 && h.a.length <= 3000);
  if (!okHistory) return Response.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  if (AI_OFF) return Response.json({
    category: "nature", // placeholder, so the ••• menu can be tried in design mode
    topic: "A placeholder topic",
    title: "A placeholder title",
    text: `Design mode is on, so this is placeholder text instead of a real answer about "${q}". A real answer is about this long: a few sentences that open with the most surprising point and then explain it simply, in plain, friendly language that fits in a minute of reading.`,
    sources: [],
  });
  try {
    const { text, sources } = await gemini({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [
        ...history.flatMap((h: { q: string; a: string }) => [{ role: "user", parts: [{ text: h.q }] }, { role: "model", parts: [{ text: h.a }] }]),
        { role: "user", parts: [{ text: q }] },
      ],
      // Google Search grounding gives real sources but isn't in the free quota. Set GEMINI_SEARCH=1 once billing is on.
      ...(process.env.GEMINI_SEARCH === "1" && { tools: [{ google_search: {} }] }),
    });
    if (!text) return Response.json({ error: "No answer this time. Try rephrasing." }, { status: 502 });
    // "Category: …", "Topic: …" and optional "Title: …" lines first (see SYSTEM). An unknown category is dropped.
    const c = text.match(/^\s*Category:\s*(\w+)\s*\n+/);
    let rest = c ? text.slice(c[0].length) : text;
    const t = rest.match(/^\s*Topic:\s*(.+)\n+/);
    if (t) rest = rest.slice(t[0].length);
    const m = rest.match(/^\s*Title:\s*(.+)\n+/);
    const category = IDS.includes(c?.[1].toLowerCase() ?? "") ? c![1].toLowerCase() : undefined;
    return Response.json({ category, topic: t?.[1].trim(), title: m?.[1].trim(), text: m ? rest.slice(m[0].length) : rest, sources });
  } catch (e) {
    return errorResponse(e);
  }
}
