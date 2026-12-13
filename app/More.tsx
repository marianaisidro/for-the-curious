"use client";
import { useEffect, useRef, useState } from "react";
import { type Answer, type Turn, askQuestion } from "@/lib/content";
import { type CategoryId, NUDGE, rate } from "@/lib/user";
import { category } from "@/lib/categories";
import Composer from "./Composer";

// A short conversation about a fact (Explore) or a question (/ask): the first answer, then follow-ups.
// The first answer is fetched only once you scroll to it (saves quota), unless `eager`.
export default function More({ f, eager, asked: showQ, onFirst }: {
  f: { text: string; category?: CategoryId };
  eager?: boolean;
  asked?: boolean; // show the opening question as a bubble too (/ask)
  onFirst?: (a: Answer) => void; // the first answer arrived (the /ask page takes its topic and category from it)
}) {
  const ref = useRef<HTMLElement>(null);
  const [turns, setTurns] = useState<{ q?: string; a?: Answer; error?: string }[]>([showQ ? { q: f.text } : {}]);
  const opened = useRef("");
  const asked = useRef(false); // asking counts once per topic, however long the chat gets
  const answer = (i: number, question: string, history?: Turn[]) => askQuestion(question, history).then(
    (a) => { setTurns((t) => t.map((x, j) => (j === i ? { ...x, a } : x))); if (i === 0) onFirst?.(a); },
    (e: Error) => setTurns((t) => t.map((x, j) => (j === i ? { ...x, error: e.message } : x))),
  );
  useEffect(() => {
    const open = () => { // opening the fact = mild interest; once per fact (dev mode runs effects twice)
      if (opened.current === f.text) return;
      opened.current = f.text;
      if (f.category) rate(f.category, NUDGE.open);
      answer(0, f.text);
    };
    if (eager) { open(); return; } // opened on purpose: no need to wait for a scroll
    const io = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      open();
    }, { rootMargin: "0px 0px -30% 0px" }); // only once scrolled into view, not just peeking
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [f.text]); // eslint-disable-line react-hooks/exhaustive-deps

  // Where the thread scrolls on its own (modal, /ask): the first answer reads from the top; follow-ups keep the newest turn in view.
  const thread = useRef<HTMLDivElement>(null);
  useEffect(() => { if (turns.length > 1) thread.current?.scrollTo({ top: thread.current.scrollHeight, behavior: "smooth" }); }, [turns]);

  const busy = turns.some((t) => !t.a && !t.error);
  function send(q: string) {
    const cat = f.category ?? turns[0].a?.category;
    if (cat && !asked.current) { asked.current = true; rate(cat, NUDGE.ask); }
    setTurns((t) => [...t, { q }]);
    // The chat so far (answered turns only); the first turn's question is the fact itself.
    const history = turns.flatMap((t) => (t.a ? [{ q: t.q ?? f.text, a: t.a.text || [t.a.title, ...(t.a.options ?? [])].join("\n") }] : [])).slice(-10);
    answer(turns.length, q, history);
  }

  const topic = f.category ?? turns[0].a?.category; // your questions take the topic's colour
  return (
    <section ref={ref} className="more" aria-live="polite" aria-label="More about this"
      style={topic ? { "--bubble": category(topic).color } as React.CSSProperties : undefined}>
      <div ref={thread} className="more-thread">
      {turns.map((t, i) => (
        <div key={i} className="more-turn">
          {t.q && <p className="more-q">{t.q}</p>}
          {t.error ? <p className="small" role="alert">{t.error}</p>
            : t.a ? (
              <div className="more-a"><Typed a={t.a} pick={busy ? undefined : send} /></div>
            ) : <p className="more-wait">Looking into it…</p> /* the C loader is for pages only, not inside the chat */}
        </div>
      ))}
      </div>
      <Composer onAsk={send} disabled={busy} placeholder="Ask a follow-up question…" aria-label="Ask a follow-up question" />
    </section>
  );
}

// "N Sources" opens numbered source cards under the answer.
function Sources({ a }: { a: Answer }) {
  if (!a.sources.length) return <span className="more-badge">AI-generated · no sources yet</span>;
  return (
    <details className="sources" onToggle={(e) => e.currentTarget.open && e.currentTarget.scrollIntoView({ block: "nearest", behavior: "smooth" })}>
      <summary className="more-badge">
        <span className="more-thumbs" aria-hidden><i /><i /></span>{a.sources.length} Sources
      </summary>
      <ol className="source-list">
        {a.sources.map((s, i) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer"><small>{i + 1}</small><span>{s.title}</span></a>
          </li>
        ))}
      </ol>
    </details>
  );
}

// Paragraphs and "- " bullet lines (the answer's only formatting); consecutive bullets make one list.
function Blocks({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) out.push(<ul key={out.length}>{list.map((l, i) => <li key={i}>{l}</li>)}</ul>); list = []; };
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (/^[-•*] /.test(line)) list.push(line.slice(2));
    else { flush(); out.push(<p key={out.length}>{line}</p>); }
  }
  flush();
  return <div className="more-text" aria-hidden>{out}</div>;
}

// Answers appear as if typed: title first, then the text; sources once it's done.
// Screen readers get the whole answer at once (the typing is aria-hidden).
function Typed({ a, pick }: { a: Answer; pick?: (q: string) => void }) {
  const title = a.title ?? "", all = title.length + a.text.length;
  const [n, setN] = useState(() => (matchMedia("(prefers-reduced-motion: reduce)").matches ? all : 0));
  useEffect(() => {
    if (n >= all) return;
    const id = setTimeout(() => setN(n + 3), 16);
    return () => clearTimeout(id);
  }, [n, all]);
  return (
    <>
      <span className="sr-only">{title} {a.text}</span>
      {title && <h2 aria-hidden>{title.slice(0, n)}</h2>}
      <Blocks text={a.text.slice(0, Math.max(0, n - title.length))} />
      {n >= all && (a.options
        // Vague question: pick what you meant (Figma "Ask" mobile: → options under the title).
        ? a.options.map((o) => <button key={o} className="more-option" disabled={!pick} onClick={() => pick?.(o)}><span className="arrow" aria-hidden>→</span>{o}</button>)
        : <Sources a={a} />)}
    </>
  );
}
