// Server-only (import from app/api routes): the Gemini key never reaches the browser.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Design mode: set AI_OFF=1 in .env.local to use sample content and spend no Gemini requests.
export const AI_OFF = process.env.AI_OFF === "1";

export class GeminiError extends Error {
  constructor(public status: number) { super(`Gemini ${status}`); }
}

type Gemini = {
  candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri: string; title?: string } }[] } }[];
};

export async function gemini(body: object, model = "gemini-3.5-flash-lite") {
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
