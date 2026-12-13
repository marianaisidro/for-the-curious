"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ART, type Feed, discover } from "@/lib/content";
import { Photo } from "./Photo";
import { type Saved, category, chipStyle, getSaved, getTaste, useUser } from "@/lib/user";
import Composer from "./Composer";
import Tour from "./Tour";

const ask = (q: string) => `/ask?q=${encodeURIComponent(q)}`;

export default function Home() {
  const user = useUser();
  const router = useRouter();
  const [feed, setFeed] = useState<Feed | null>(null);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [active, setActive] = useState(0); // card crossing the middle of the screen; the band takes its colour
  // Fresh, AI-generated content on every visit, based on your interests.
  useEffect(() => {
    if (!user) return;
    setSaved(getSaved().slice(0, 4)); // newest first
    let live = true;
    discover(user.interests, getTaste()).then((f) => live && setFeed(f));
    return () => { live = false; };
  }, [user]);
  // The active card is the one on the middle line of the screen, scrolling down or up.
  useEffect(() => {
    if (!feed) return;
    const cards = [...document.querySelectorAll<HTMLElement>(".band .card")];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(cards.indexOf(e.target as HTMLElement)); }),
      { rootMargin: "-50% 0px -50% 0px" });
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [feed]);
  if (!user) return null;
  const bandColor = feed?.facts[active] ? category(feed.facts[active].category).color : "var(--mind)";

  const heading = (
    <div className="heading">
      <h1 className="h1">What are you curious about, {user.name}?</h1>
      <p className="sub">Big questions, little wonders, and everything in between.</p>
    </div>
  );

  return (
    <>
      <section className="hero">
        {heading}
        <Composer tall data-tour="composer" onAsk={(q) => router.push(ask(q))} />
        <div className="suggest" data-tour="suggestions">
          <p className="small">Here are some suggestions:</p>
          <div className="chips">
            {feed
              ? feed.suggestions.map((s) => (
                <Link key={s.text} href={ask(s.text)} className="chip" style={chipStyle(category(s.category))}>{s.text}</Link>
              ))
              : [0, 1, 2].map((i) => <span key={i} className="chip skeleton" aria-hidden>Thinking of a question…</span>)}
          </div>
        </div>
      </section>

      <section className="band" style={{ background: bandColor }}>
        <div className="band-intro">
          <div className="heading left">
            <h2 className="h1">Picked for you today</h2>
            <p className="sub">A minute each. Tap one to dig deeper.</p>
          </div>
        </div>
        <div className="band-facts" data-tour="facts" aria-busy={!feed}>
          {(feed?.facts ?? [null, null, null]).map((f, i) => {
            const c = f ? category(f.category) : null;
            return (
              <article key={f?.text ?? i} className="card">
                <div className="card-head">
                  <p className={`card-title${f ? "" : " skeleton"}`}>{f?.text ?? "Finding something new…"}</p>
                  {c && <span className="chip tag">{c.label}</span>}
                </div>
                {f ? <Photo className="card-art" q={f.photo ?? f.text} img /> : <img className="card-art" src={ART} alt="" />}
                {f && <Link className="btn btn-tertiary card-link" href={ask(f.text)}>How does that work? <span className="arrow" aria-hidden>→</span></Link>}
              </article>
            );
          })}
        </div>
      </section>

      {/* Latest saved facts. Hidden until something is saved. */}
      {saved.length > 0 && (
        <section className="section back" data-tour="topics">
          <div className="back-head">
            <div className="heading left">
              <h2 className="h1">Pick up where you left off</h2>
              <p className="sub">Your latest saved facts.</p>
            </div>
            <Link href="/saved" className="btn">See all saved facts <span className="arrow" aria-hidden>→</span></Link>
          </div>
          <div className="topics">
            {saved.map((s, i) => (
              <Link key={s.text} href={ask(s.text)} className="topic" style={{ ...chipStyle(category(s.category)), "--i": i } as React.CSSProperties}>
                <Photo q={s.text} img credit={false} /> {/* inside a link: credit shows on the bigger cards */}
                <span>
                  <strong>{s.title ?? s.text}</strong>
                  <span className="btn btn-tertiary">Read again <span className="arrow" aria-hidden>→</span></span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Tour />
    </>
  );
}
