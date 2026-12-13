"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, safeNext, saveUser, shuffled, useChipScroll, useMedia, usePageBg } from "@/lib/user";

// One "Did you know" per category, in CATEGORIES order. Real, checked facts (same ones as the landing chats).
const QUESTIONS = [
  "Did you know the Mona Lisa was once stolen?",
  "Did you know the Earth was measured around 240 BC?",
  "Did you know your brain uses about 20% of your energy?",
  "Did you know a day on Venus is longer than its year?",
  "Did you know octopus have three hearts?",
  "Did you know there are about 7,000 languages?",
  "Did you know a real moth was once found in a computer?",
  "Did you know chilling an onion makes you cry less?",
];
// Background photo per category (picked by hand). Nature keeps the octopus.
const BG = (id: string) => (id === "nature" ? "/octopus.jpg" : `/bg/${id}.jpg`);

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slide, setSlide] = useState(0);
  // New random order on every visit; set after mount (random on the server would not match the browser).
  const [slides, setSlides] = useState<{ c: (typeof CATEGORIES)[number]; q: string }[]>([]);
  useEffect(() => {
    setSlides(shuffled(CATEGORIES.map((c, i) => ({ c, q: QUESTIONS[i] }))));
    CATEGORIES.forEach((c) => { new Image().src = BG(c.id); }); // load all photos up front, so a slide never flashes empty
  }, []);
  const chips = useRef<HTMLDivElement>(null);
  useChipScroll(chips, slide);
  // Moves to the next category every 5s; clicking a chip restarts the timer from there.
  useEffect(() => {
    const t = setTimeout(() => setSlide((slide + 1) % CATEGORIES.length), 5000);
    return () => clearTimeout(t);
  }, [slide]);
  // The page takes the active category's colour (body fades between them, see globals.css). Mobile has no slider: nature.
  // Not a CSS body:has(.signup) rule: Next keeps visited pages alive but hidden, so it would colour every page after.
  usePageBg(useMedia("(max-width: 760px)") ? "nature" : slides[slide]?.c.id ?? "nature");
  // Typing effect: the question appears letter by letter; with reduced motion it shows at once.
  const q = slides[slide]?.q ?? "";
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(q.length);
    setTyped(0);
    const t = setInterval(() => setTyped((n) => (n < q.length ? n + 1 : n)), 45);
    return () => clearInterval(t);
  }, [q]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Testing mode: name only, and every sign-up starts onboarding fresh.
    // No email for now: real accounts (and the data protection they need) are still being decided.
    saveUser({ name: name.trim(), interests: [] });
    const next = new URLSearchParams(location.search).get("next");
    router.push(`/onboarding?next=${encodeURIComponent(safeNext(next))}`);
  }

  return (
    <section className="page-pad signup">
      <title>{"Sign up · For the Curious"}</title>
      <div className="signup-art" style={slides[slide] && { backgroundImage: `linear-gradient(#0000004d, #0000004d), url(${BG(slides[slide].c.id)})` }}>
        <p className="signup-title" aria-label={q}><span aria-hidden>{q.slice(0, typed)}</span></p>
        <div ref={chips} className="promo-chips" role="group" aria-label="Topics">
          {slides.map(({ c }, i) => (
            <button key={c.id} type="button" className="chip" aria-pressed={i === slide} onClick={() => setSlide(i)}
              style={{ "--c": c.color } as React.CSSProperties}>{c.label}</button>
          ))}
        </div>
      </div>
      <form className="signup-form" onSubmit={submit}>
        <h1 className="signup-h">Welcome!<br />What should I call you?</h1>
        <input className="signup-name" aria-label="Your name" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)}
          required autoFocus autoComplete="given-name" />
        <button className="btn" type="submit" disabled={!name.trim()}>Set up your preferences <span className="arrow" aria-hidden>→</span></button>
      </form>
    </section>
  );
}
