"use client";
import { useEffect, useState } from "react";

// Example questions for the big (tall) field: typed letter by letter, one after another, in a loop.
const EXAMPLES = [
  "I’ve always wondered about how cars actually work…",
  "I’ve always wondered why the sky is blue…",
  "I’ve always wondered how bees make honey…",
];

// Figma "Composer": an underlined text field with a send button. `tall` = the Home hero version.
export default function Composer({ onAsk, disabled, tall, placeholder, ...rest }: {
  onAsk: (q: string) => void; disabled?: boolean; tall?: boolean; placeholder?: string;
} & Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit">) {
  const [v, setV] = useState("");
  const [ex, setEx] = useState(0); // which example
  const [n, setN] = useState(0); // letters typed so far
  useEffect(() => {
    if (!tall || placeholder || v) return; // nothing to animate, or the user is typing
    const full = EXAMPLES[ex];
    const next = () => { setN(0); setEx((ex + 1) % EXAMPLES.length); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(full.length);
      const t = setTimeout(next, 4000);
      return () => clearTimeout(t);
    }
    const t = n < full.length ? setTimeout(() => setN(n + 1), 45) : setTimeout(next, 2000); // hold 2s, then the next one
    return () => clearTimeout(t);
  }, [tall, placeholder, v, ex, n]);
  const hint = placeholder ?? (tall ? EXAMPLES[ex].slice(0, n) : EXAMPLES[0]);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = v.trim();
    if (!q || disabled) return;
    setV("");
    onAsk(q);
  }
  return (
    <form className={`composer${tall ? " tall" : ""}`} onSubmit={submit} {...rest}>
      <textarea rows={1} value={v} onChange={(e) => setV(e.target.value)} maxLength={300} aria-label="Ask anything" placeholder={hint}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <div className="composer-tools">
        <button type="submit" className="tool-btn send" aria-label="Ask" disabled={disabled}>↑</button>
      </div>
    </form>
  );
}
