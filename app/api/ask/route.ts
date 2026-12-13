import { AI_OFF, errorResponse, gemini, styleOf } from "@/lib/gemini";
import { CATEGORIES } from "@/lib/categories";

const IDS: string[] = CATEGORIES.map((c) => c.id);

const SYSTEM = `You are "For the Curious", a companion for curious people with a few free minutes.
Answer in English, in plain text. No markdown, except bullet points: lines that start with "- ".
Open with the most surprising or interesting point.
Be accurate. Never invent facts, names, numbers or sources. If something is uncertain or debated, say so.
Start with a line "Category: <one of ${IDS.join(", ")}>" for the closest topic,
then a line "Topic: <2 to 6 words naming what the question is about>",
then a line "Photo: <1 to 3 plain English words to find a stock photo of what the question is about>".
If a short title helps, put it alone on the next line as "Title: <up to 6 words>", then the answer.
In a follow-up, answer the latest question itself, directly. Earlier messages are only context: do not repeat or retell them.
If the question is too vague to answer well (a single word or a broad subject, like "beer"), do not answer it.
Instead, after the Category line, a Topic line with just the subject (for example "Topic: Beer") and a Photo line, write "Title: A lot to know about <subject>, what would you like to know more?"
and then 4 lines, each starting with "- ", with short, different questions the person might mean. Nothing else.
Privacy: never share, guess or discuss personal information about the people who made this app or about any private person
(names, contact details, location, work, life). If asked, say kindly that you can't share that and offer to answer a curious question instead.`;

// How long and how deep, from the onboarding answer. A follow-up asking for more detail always gets it.
const STYLE = {
  quick: `Quick & fun: 40 to 80 words. Short sentences, everyday words, a light tone. One or two sentences, then 2 to 4 short bullet points.
Keep titles short and plain, without jargon; explain any technical term in a few words. Don't go deep unless the person asks for more detail.`,
  both: `A little of both: 90 to 160 words. A short paragraph of context, then 3 to 5 bullet points with the key points.`,
  deep: `Leave nothing out: 220 to 380 words. This person wants to go deep: explain how and why, with background, history and well-established numbers.
Use several short paragraphs, and bullet points where they help list things.`,
};

export async function POST(req: Request) {
  const { q, history = [], style } = await req.json().catch(() => ({}));
  if (typeof q !== "string" || !q.trim() || q.length > 500)
    return Response.json({ error: "Please ask a question (up to 500 characters)." }, { status: 400 });
  // Earlier turns of the same chat: a few short question/answer pairs, nothing else.
  const okHistory = Array.isArray(history) && history.length <= 10 && history.every((h) =>
    typeof h?.q === "string" && typeof h?.a === "string" && h.q.length <= 500 && h.a.length <= 3000);
  if (!okHistory) return Response.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  if (AI_OFF) return Response.json({
    category: "nature", // placeholder, so the ••• menu can be tried in design mode
    topic: "A placeholder topic",
    photo: "octopus",
    ...(!q.trim().includes(" ") // one word = vague: show the refine options (placeholder questions)
      ? { title: `A lot to know about ${q.trim().toLowerCase()}, what would you like to know more?`, text: "",
          options: [`What are all types of ${q.trim().toLowerCase()}?`, `How was ${q.trim().toLowerCase()} first invented?`, `All about ${q.trim().toLowerCase()}`] }
      : { title: "A placeholder title", text: `Design mode is on, so this is placeholder text instead of a real answer about "${q}". A real answer is about this long: a few sentences that open with the most surprising point and then explain it simply, in plain, friendly language that fits in a minute of reading.` }),
    sources: [],
  });
  try {
    const { text, sources } = await gemini({
      systemInstruction: { parts: [{ text: `${SYSTEM}\nLength and depth. ${STYLE[styleOf(style)]}` }] },
      contents: [
        ...history.flatMap((h: { q: string; a: string }) => [{ role: "user", parts: [{ text: h.q }] }, { role: "model", parts: [{ text: h.a }] }]),
        { role: "user", parts: [{ text: q }] },
      ],
      // Google Search grounding gives real sources but isn't in the free quota. Set GEMINI_SEARCH=1 once billing is on.
      ...(process.env.GEMINI_SEARCH === "1" && { tools: [{ google_search: {} }] }),
    });
    if (!text) return Response.json({ error: "No answer this time. Try rephrasing." }, { status: 502 });
    // "Category: …", "Topic: …", "Photo: …" and optional "Title: …" lines first (see SYSTEM). An unknown category is dropped.
    const c = text.match(/^\s*Category:\s*(\w+)\s*\n+/);
    let rest = c ? text.slice(c[0].length) : text;
    const t = rest.match(/^\s*Topic:\s*(.+)\n+/);
    if (t) rest = rest.slice(t[0].length);
    const ph = rest.match(/^\s*Photo:\s*(.+)\n+/);
    if (ph) rest = rest.slice(ph[0].length);
    const m = rest.match(/^\s*Title:\s*(.+)\n+/);
    const category = IDS.includes(c?.[1].toLowerCase() ?? "") ? c![1].toLowerCase() : undefined;
    const body = m ? rest.slice(m[0].length) : rest;
    // Vague question: the body is only "- " lines, the questions to pick from (see SYSTEM).
    const lines = body.split("\n").map((l) => l.trim()).filter(Boolean);
    const options = lines.length && lines.every((l) => l.startsWith("- ")) ? lines.map((l) => l.slice(2).trim()).slice(0, 4) : undefined;
    return Response.json({ category, topic: t?.[1].trim(), photo: ph?.[1].trim(), title: m?.[1].trim(), text: options ? "" : body, options, sources });
  } catch (e) {
    return errorResponse(e);
  }
}
