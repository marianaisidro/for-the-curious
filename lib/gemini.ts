// Server-only (import from app/api routes): the Gemini key never reaches the browser.

// Onboarding "How do you like your facts?" (labels in app/onboarding/page.tsx). Not answered = a little of both.
export const styleOf = (s: unknown) => (s === "Quick & fun" ? "quick" : s === "Leave nothing out!" ? "deep" : "both");
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Design mode: set AI_OFF=1 in .env.local to use sample content and spend no Gemini requests.
export const AI_OFF = process.env.AI_OFF === "1";

export class GeminiError extends Error {
  constructor(public status: number) { super(`Gemini ${status}`); }
}

type Gemini = {
  candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri: string; title?: string } }[] } }[];
};

// Gemini first. If it is out of quota, busy or down and GROQ_API_KEY is set, ask Groq instead.
export async function gemini(body: GeminiBody, model = "gemini-3.5-flash-lite") {
  try {
    return await callGemini(body, model);
  } catch (e) {
    if (!process.env.GROQ_API_KEY || !(e instanceof GeminiError) || ![429, 500, 503, 504].includes(e.status)) throw e;
    return groq(body);
  }
}

type GeminiBody = {
  systemInstruction?: { parts: { text: string }[] };
  contents: { role?: string; parts: { text: string }[] }[];
  generationConfig?: { responseMimeType?: string; responseSchema?: object; temperature?: number; thinkingConfig?: object };
  tools?: object[];
};

// Groq speaks the OpenAI format, so the Gemini body is translated. No web sources there.
async function groq(body: GeminiBody) {
  const json = body.generationConfig?.responseMimeType === "application/json";
  const system = (body.systemInstruction?.parts.map((p) => p.text).join("\n") ?? "")
    + (json ? `\nReply only with JSON that follows this JSON schema: ${JSON.stringify(body.generationConfig?.responseSchema)}` : "");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      reasoning_effort: "low",
      temperature: body.generationConfig?.temperature,
      ...(json && { response_format: { type: "json_object" } }),
      messages: [
        { role: "system", content: system },
        ...body.contents.map((c) => ({ role: c.role === "model" ? "assistant" : "user", content: c.parts.map((p) => p.text).join("\n") })),
      ],
    }),
    signal: AbortSignal.timeout(25_000),
  }).catch(() => { throw new GeminiError(504); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Groq error", res.status, data.error?.message);
    throw new GeminiError(res.status);
  }
  return { text: String(data.choices?.[0]?.message?.content ?? "").trim(), sources: [] as { title: string; url: string }[] };
}

async function callGemini(body: GeminiBody, model: string) {
  if (!process.env.GEMINI_API_KEY) throw new GeminiError(500);
  const res = await fetch(`${BASE}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25_000), // never leave the user waiting forever
  }).catch(() => { throw new GeminiError(504); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error("Gemini error", res.status, data.error?.message);
    throw new GeminiError(res.status);
  }
  const c = (data as Gemini).candidates?.[0];
  return {
    text: c?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? "",
    sources: (c?.groundingMetadata?.groundingChunks ?? []).flatMap((g) => (g.web ? [{ title: g.web.title ?? g.web.uri, url: g.web.uri }] : [])),
  };
}

// Friendly message for the UI.
export function errorResponse(e: unknown) {
  const status = e instanceof GeminiError ? e.status : 502;
  const error = status === 429 ? "Too many questions right now. Try again in a minute."
    : status === 504 ? "The AI is taking too long right now. Please try again."
    : "Something went wrong. Please try again.";
  return Response.json({ error }, { status: status === 429 || status === 504 ? status : 502 });
}
