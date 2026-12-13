"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, safeNext, saveUser, shuffled, useChipScroll } from "@/lib/user";

// One "Did you know" per category, in CATEGORIES order. Real, checked facts (same ones as the landing chats).
const QUESTIONS = [
  "Did you know the Mona Lisa was once stolen?",
  "Did you know the Earth was measured around 240 BC?",
  "Did you know your brain uses about 20% of your energy?",
  "Did you know a day on Venus is longer than its year?",
  "Did you know an octopus has three hearts?",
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
  // Moves to the next category every 4s; clicking a chip restarts the timer from there.
  useEffect(() => {
    const t = setTimeout(() => setSlide((slide + 1) % CATEGORIES.length), 4000);
    return () => clearTimeout(t);
  }, [slide]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Testing mode: name only, and every sign-up starts onboarding fresh.
    // ponytail: the email field is only in the design for now; nothing reads or stores it until real auth arrives.
    saveUser({ name: name.trim(), email: "", interests: [] });
    const next = new URLSearchParams(location.search).get("next");
    router.push(`/onboarding?next=${encodeURIComponent(safeNext(next))}`);
  }

  return (
    <section className="page-pad signup">
      <title>{"Sign up · For the Curious"}</title>
      <div className="signup-art" style={slides[slide] && { backgroundImage: `linear-gradient(#0000004d, #0000004d), url(${BG(slides[slide].c.id)})` }}>
        <p key={slide + (slides[slide]?.q ?? "")} className="signup-title" aria-live="polite">{slides[slide]?.q}</p>
        <div ref={chips} className="promo-chips" role="group" aria-label="Topics">
          {slides.map(({ c }, i) => (
            <button key={c.id} type="button" className="chip" aria-pressed={i === slide} onClick={() => setSlide(i)}
              style={{ "--c": c.color } as React.CSSProperties}>{c.label}</button>
          ))}
        </div>
      </div>
      <form className="signup-form" onSubmit={submit}>
        <div className="heading left">
          <h1 className="h1">Sign up</h1>
          <p className="sub">Tell us your name and we’ll pick facts just for you.</p>
        </div>
        <label className="field"><span>Name<i aria-hidden>*</i></span>
          <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus autoComplete="given-name" />
        </label>
        <label className="field"><span>Email<i aria-hidden>*</i></span>
          <input type="email" name="email" autoComplete="email" />
        </label>
        <div className="signup-actions">
          <button className="btn" type="submit" disabled={!name.trim()}>Create account</button>
          <Link href="/login" className="btn btn-tertiary">Go back</Link>
        </div>
      </form>
    </section>
  );
}
