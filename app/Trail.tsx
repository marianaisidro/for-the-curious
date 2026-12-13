"use client";
import { useEffect, useRef } from "react";

// A thin line that follows the mouse and shrinks away behind it.
// Mouse only: skipped on touch screens and for people who prefer reduced motion.
const LIFE = 225; // ms a point stays on the line
// Category colours, in palette order; each new stroke takes the next one, never the background's colour.
const COLORS = ["mind", "art", "tech", "history", "world", "nature", "science", "everyday"];

export default function Trail() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const root = getComputedStyle(document.documentElement);
    // Any CSS colour → [r, g, b] (the canvas parses it, incl. color-mix hover/active tints).
    const norm = (c: string) => {
      ctx.fillStyle = "#000"; ctx.fillStyle = c;
      const v = ctx.fillStyle as string;
      if (v.startsWith("#")) return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
      const n = v.match(/[\d.]+/g)!.map(Number);
      return v.startsWith("color(") ? n.slice(0, 3).map((x) => x * 255) : n.slice(0, 3); // color(srgb 0–1 …) from color-mix hovers
    };
    // "Same colour" = close enough to read as the same: also catches the darker hover/active state of a colour.
    const near = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 50;
    const colors = COLORS.map((c) => norm(root.getPropertyValue(`--${c}`).trim()));
    // Background colour under the pointer: the first non-transparent one going up from the element there.
    const bgAt = (x: number, y: number) => {
      for (let el = document.elementFromPoint(x, y); el; el = el.parentElement) {
        const b = getComputedStyle(el).backgroundColor;
        if (b !== "rgba(0, 0, 0, 0)" && b !== "transparent") return norm(b);
      }
      return norm(getComputedStyle(document.body).backgroundColor);
    };
    let stroke = -1;
    const pts: { x: number; y: number; t: number }[] = [];
    let frame = 0;

    const resize = () => {
      const dpr = devicePixelRatio || 1;
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (pts.length > 2) {
        // Smooth curve through the midpoints between samples.
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.strokeStyle = `rgb(${colors[stroke % colors.length]})`;
        ctx.lineWidth = 3;
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.stroke();
      }
      frame = pts.length ? requestAnimationFrame(draw) : 0; // idle when the mouse stops
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      // The last line has faded: start a new one in the next colour.
      if (!pts.length || now - pts[pts.length - 1].t > LIFE) { pts.length = 0; stroke++; }
      // Rule: the line is never the colour of the background it is on; skip to the next colour if it would be.
      const bg = bgAt(e.clientX, e.clientY);
      for (let i = 0; i < colors.length && near(colors[stroke % colors.length], bg); i++) stroke++;
      pts.push({ x: e.clientX, y: e.clientY, t: now });
      if (!frame) frame = requestAnimationFrame(draw);
    };

    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={ref} className="trail" aria-hidden />;
}
