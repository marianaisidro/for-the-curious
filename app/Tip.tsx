"use client";
import { useEffect, useLayoutEffect, useState } from "react";

// A tip, or a few in a row, the first time someone reaches a feature (chat, Explore).
// Each step points at the first visible element matching `target` (a CSS selector), waiting until it shows up.
type Step = { target: string; title: string; text: string };

// SVG path for a rounded rectangle, used as the spotlight hole.
const hole = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const find = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)].find((el) => el.getClientRects().length);

export default function Tip({ id, steps }: { id: string; steps: Step[] }) {
  const key = `ftc-tip-${id}`;
  const [step, setStep] = useState(-1);
  const [el, setEl] = useState<HTMLElement>();
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => { if (!localStorage.getItem(key)) setStep(0); }, [key]);

  // Wait for the target (answers and cards load after the page).
  useEffect(() => {
    if (step < 0) return;
    setEl(undefined); setRect(null);
    const look = () => { const found = find(steps[step].target); if (found) { setEl(found); return true; } };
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

  const finish = () => { localStorage.setItem(key, "1"); setStep(-1); };
  if (step < 0 || !rect) return null;

  const pad = 8;
  const below = rect.bottom + 180 < innerHeight;
  const above = rect.top - 180 > 0;
  const left = Math.min(Math.max(16, rect.left + rect.width / 2 - 160), innerWidth - 336);
  const last = step === steps.length - 1;

  return (
    <div className="tour" onKeyDown={(e) => e.key === "Escape" && finish()}>
      {/* Blurred dim with a rounded hole cut out over the target (Figma: #361415 20%, background blur 8). */}
      <div className="tour-dim" style={{ clipPath: `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z ${hole(rect.left - pad, rect.top - pad, rect.width + pad * 2, rect.height + pad * 2, 16)}")` }} />
      <div role="dialog" aria-labelledby="tour-title" className="tour-tip"
        style={below ? { top: rect.bottom + pad + 12, left } : above ? { bottom: innerHeight - rect.top + pad + 12, left } : { bottom: 16, left }}>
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
