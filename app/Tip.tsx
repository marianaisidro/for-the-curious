"use client";
import { useEffect, useLayoutEffect, useState } from "react";
import { CATEGORIES } from "@/lib/categories";

// A tip, or a few in a row, the first time someone reaches a feature (chat, Explore).
// Each step points at the first visible element matching `target` (a CSS selector), waiting until it shows up.
type Step = { target: string; title: string; text: string };

const find = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].find((el) => el.getClientRects().length);

export default function Tip({ id, steps }: { id: string; steps: Step[] }) {
  const key = `ftc-tip-${id}`;
  const [step, setStep] = useState(-1);
  const [el, setEl] = useState<HTMLElement>();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [color, setColor] = useState<string>(CATEGORIES[0].color);

  useEffect(() => { if (!localStorage.getItem(key)) setStep(0); }, [key]);

  // Wait for the target (answers and cards load after the page).
  useEffect(() => {
    if (step < 0) return;
    setEl(undefined); setRect(null);
    const look = () => {
      const found = find(steps[step].target);
      if (!found) return;
      // A random category colour, never the one before nor the card's own (the target takes it too and must stand out).
      const box = found.closest<HTMLElement>(".card")?.style;
      const card = box && (box.getPropertyValue("--chip") || box.background);
      setColor((prev) => { const rest = CATEGORIES.filter((c) => c.color !== prev && c.color !== card); return rest[Math.floor(Math.random() * rest.length)].color; });
      setEl(found);
      return true;
    };
    if (look()) return;
    const t = setInterval(() => look() && clearInterval(t), 400);
    return () => clearInterval(t);
  }, [step, steps]);

  useLayoutEffect(() => {
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const measure = () => setRect(el.getBoundingClientRect());
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el); ro.observe(document.body);
    addEventListener("resize", measure);
    addEventListener("scroll", measure);
    return () => { ro.disconnect(); removeEventListener("resize", measure); removeEventListener("scroll", measure); };
  }, [el]);

  // The target takes the pop-up's colour, so it stands out.
  useLayoutEffect(() => {
    if (!el) return;
    Object.assign(el.style, { background: color, borderRadius: "12px" });
    return () => { el.style.background = ""; el.style.borderRadius = ""; };
  }, [el, color]);

  const finish = () => { localStorage.setItem(key, "1"); setStep(-1); setEl(undefined); };
  // A click or tap anywhere outside the pop-up closes it for good.
  useEffect(() => {
    if (!el) return;
    const out = (e: Event) => { if (!(e.target as HTMLElement).closest(".tour-tip")) { localStorage.setItem(key, "1"); setStep(-1); setEl(undefined); } };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [el, key]);
  if (step < 0 || !rect) return null;

  const pad = 8;
  const below = rect.bottom + 180 < innerHeight;
  const above = rect.top - 180 > 0;
  const left = Math.min(Math.max(16, rect.left + rect.width / 2 - 160), innerWidth - 336);
  const last = step === steps.length - 1;

  return (
    <div className="tour" onKeyDown={(e) => e.key === "Escape" && finish()}>
      <div role="dialog" aria-labelledby="tour-title" className="tour-tip"
        style={{ background: color, ...(below ? { top: rect.bottom + pad + 12, left } : above ? { bottom: innerHeight - rect.top + pad + 12, left } : { bottom: 16, left }) }}>
        {steps.length > 1 && <span className="small">{step + 1} of {steps.length}</span>}
        <strong id="tour-title">{steps[step].title}</strong>
        <p>{steps[step].text}</p>
        <div className="tour-actions">
          {steps.length > 1 ? <button className="btn btn-tertiary btn-sm" onClick={finish}>Skip</button> : <span />}
          <button key={step} autoFocus className="btn btn-sm" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? "Got it" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
