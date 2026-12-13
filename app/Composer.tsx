"use client";
import { useState } from "react";

// Figma "Composer": an underlined text field with a send button. `tall` = the Home hero version.
export default function Composer({ onAsk, disabled, tall, placeholder = "I’ve always wondered about how cars actually work…", ...rest }: {
  onAsk: (q: string) => void; disabled?: boolean; tall?: boolean; placeholder?: string;
} & Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit">) {
  const [v, setV] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = v.trim();
    if (!q || disabled) return;
    setV("");
    onAsk(q);
  }
  return (
    <form className={`composer${tall ? " tall" : ""}`} onSubmit={submit} {...rest}>
      <textarea rows={1} value={v} onChange={(e) => setV(e.target.value)} maxLength={300} aria-label="Ask anything" placeholder={placeholder}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />
      <div className="composer-tools">
        <button type="submit" className="tool-btn send" aria-label="Ask" disabled={disabled}>↑</button>
      </div>
    </form>
  );
}
