"use client";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

// Centre line of the logo's "C" (public/mark.svg), in the order it is written: from the hook, over the top, round to the bottom tip.
const C = "M17.3 15.1C19.4 15.9 22.3 15.6 24 14.2C26.3 12.3 26.6 9.4 25.9 6.9C24.9 3.2 21.7 1.6 18.6 2.1C15.7 2.5 13.2 3.6 11.4 5.5C7.6 9.4 6.6 15.1 7.4 20.6C8.2 26.6 11 32.2 16.6 33.5C22.4 34.8 27.3 30 28.4 24.4C28.8 22.6 28.8 21 28.7 19.3";

// Any CSS colour as "rgb(r, g, b)", so two colours can be compared (a hidden probe lets the browser resolve it).
function rgb(probe: HTMLElement, color: string) {
  probe.style.color = color;
  return getComputedStyle(probe).color;
}
// Colour behind the loader: the first ancestor with a background.
function bgOf(el: HTMLElement) {
  for (let e: HTMLElement | null = el; e; e = e.parentElement) {
    const b = getComputedStyle(e).backgroundColor;
    if (b !== "rgba(0, 0, 0, 0)" && b !== "transparent") return b;
  }
  return "";
}

// Loading state for pages: the "C" drawing itself as a line, a new random category colour each round
// (never the last one, never the colour it sits on). `text` = the "Loading..." line under it (Figma).
export default function Loader({ text = true, className }: { text?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [color, setColor] = useState<string>("var(--headings)"); // picked after mount: server and browser must render the same first
  const pick = (prev?: string) => {
    const el = ref.current!;
    const bg = bgOf(el);
    const pool = CATEGORIES.map((c) => c.color).filter((c) => c !== prev && rgb(el, c) !== bg);
    el.style.color = ""; // undo the probe
    setColor(pool[Math.floor(Math.random() * pool.length)]);
  };
  useEffect(() => pick(), []); // once, on mount
  return (
    <div ref={ref} className={`loader ${className ?? ""}`} role="status" aria-label="Loading">
      <svg className="loader-c" viewBox="0 0 36 36" fill="none" aria-hidden>
        <path d={C} pathLength={1} className="loader-line" style={{ stroke: color }} onAnimationIteration={() => pick(color)} />
      </svg>
      {text && <span className="loader-text" aria-hidden>Loading...</span>}
    </div>
  );
}
