"use client";
import { useEffect, useLayoutEffect, useState } from "react";

const STEPS = [
  { target: "composer", title: "Ask anything", text: "Type any question, big or small, and we’ll dig in." },
  { target: "suggestions", title: "Not sure where to start?", text: "Try one of these." },
  { target: "facts", title: "Picked for you", text: "A few facts for today. Tap “How does that work?” to dig deeper." },
  { target: "topics", title: "Pick up where you left off", text: "Your latest saved facts wait for you here." },
  { target: "account", title: "Your account", text: "Find your saved facts and profile settings here." },
];
const KEY = "ftc-tour-done";

// SVG path for a rounded rectangle, used as the spotlight hole.
const hole = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

// First-visit coach marks: spotlight one element at a time with a tooltip under (or over) it.
export default function Tour() {
  const [step, setStep] = useState(-1);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => { if (!localStorage.getItem(KEY)) setStep(0); }, []);

  useLayoutEffect(() => {
    if (step < 0) return;
    const el = document.querySelector(`[data-tour="${STEPS[step].target}"]`);
    if (!el) return setStep((s) => s + 1 < STEPS.length ? s + 1 : -1); // missing target → skip it
    const measure = () => setRect(el.getBoundingClientRect());
    // Too tall to centre with the tip beside it → bring its top near the top of the screen instead.
    const r = el.getBoundingClientRect();
    if (r.height > innerHeight - 240) scrollTo({ top: scrollY + r.top - 80, behavior: "instant" });
    else el.scrollIntoView({ block: "center", behavior: "instant" });
    measure();
    // The page fills in after the tour starts (AI content), so follow size and layout changes too.
    const ro = new ResizeObserver(measure);
    ro.observe(el); ro.observe(document.body);
    addEventListener("resize", measure);
    addEventListener("scroll", measure);
    return () => { ro.disconnect(); removeEventListener("resize", measure); removeEventListener("scroll", measure); };
  }, [step]);

  const finish = () => { localStorage.setItem(KEY, "1"); setStep(-1); };
  if (step < 0 || !rect) return null;

  const pad = 8;
  const below = rect.bottom + 180 < innerHeight;
  const above = rect.top - 180 > 0;
  const left = Math.min(Math.max(16, rect.left + rect.width / 2 - 160), innerWidth - 336);
  const last = step === STEPS.length - 1;

  return (
    <div className="tour" onKeyDown={(e) => e.key === "Escape" && finish()}>
      {/* Blurred dim with a rounded hole cut out over the target (Figma: #361415 20%, background blur 8). */}
      <div className="tour-dim" style={{ clipPath: `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z ${hole(rect.left - pad, rect.top - pad, rect.width + pad * 2, rect.height + pad * 2, 16)}")` }} />
      <div role="dialog" aria-labelledby="tour-title" className="tour-tip"
        style={below ? { top: rect.bottom + pad + 12, left } : above ? { bottom: innerHeight - rect.top + pad + 12, left } : { bottom: 16, left }}>
        <span className="small">{step + 1} of {STEPS.length}</span>
        <strong id="tour-title">{STEPS[step].title}</strong>
        <p>{STEPS[step].text}</p>
        <div className="tour-actions">
          <button className="btn btn-tertiary btn-sm" onClick={finish}>Skip</button>
          <button key={step} autoFocus className="btn btn-sm" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? "Got it" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
