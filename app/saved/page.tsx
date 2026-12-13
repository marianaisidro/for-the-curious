"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Photo } from "../Photo";
import { type Saved, cap, category, chipStyle, getSaved, revote, useUser } from "@/lib/user";
import PinMenu from "@/app/PinMenu";
import { HeartIcon } from "@/app/icons";

const PAGE = 8;
const useCols = () => useSyncExternalStore(
  (cb) => { const m = matchMedia("(max-width: 760px)"), w = matchMedia("(max-width: 1100px)");
    m.addEventListener("change", cb); w.addEventListener("change", cb);
    return () => { m.removeEventListener("change", cb); w.removeEventListener("change", cb); }; },
  () => (matchMedia("(max-width: 760px)").matches ? 1 : matchMedia("(max-width: 1100px)").matches ? 2 : 4),
  () => 4,
);

// Everything saved, newest first, in 4 columns. Click a card to read it again; ••• → Remove.
export default function SavedFacts() {
  const user = useUser();
  const cols = useCols();
  const [saved, setSaved] = useState<Saved[] | null>(null); // null until read, so the empty state doesn't flash
  const [shown, setShown] = useState(PAGE);
  useEffect(() => { if (user) setSaved(getSaved()); }, [user]);
  if (!user || !saved) return null;

  // Figma "Saved Facts / empty": centred, same layout as the Feed page.
  if (!saved.length) return (
    <section className="onboarding">
      <title>{"Saved facts · For the Curious"}</title>
      <div className="onboarding-main">
        <div className="heading">
          <h1 className="h1">Saved facts</h1>
          <p className="sub">No facts saved yet. Save the ones you love while you explore.</p>
        </div>
        <Link href="/explore" className="btn">Explore <span className="arrow" aria-hidden>→</span></Link>
      </div>
    </section>
  );

  const list = saved.slice(0, shown);
  return (
    <section className="section saved-page">
      <title>{"Saved facts · For the Curious"}</title>
      <div className="heading left">
        <h1 className="h1">Saved facts</h1>
        <p className="sub">Everything you saved, newest first.</p>
      </div>
      <div className="pins">
        {Array.from({ length: cols }, (_, c) => (
          <div key={c} className="pins-col">
            {list.map((s, i) => i % cols !== c ? null : (
              <article key={s.text} className="card pin" style={chipStyle(category(s.category))}>
                <div className="card-head">
                  <div className="card-stack">
                    <span className="chip tag">{category(s.category).label}</span>
                    <Link className="card-title card-link" href={`/ask?q=${encodeURIComponent(s.text)}`}>{cap(s.title ?? s.text)}</Link>
                  </div>
                  <PinMenu items={[{ label: "Remove", icon: <HeartIcon />, on: () => { revote(s, 1, 1); setSaved(getSaved()); } }]} />
                </div>
                <Photo className="card-art" q={s.photo ?? s.title ?? s.text} img style={{ height: (Math.floor(i / cols) + c) % 2 ? 140 : 259 }} />
              </article>
            ))}
          </div>
        ))}
      </div>
      {saved.length > shown && <button className="btn" onClick={() => setShown(shown + PAGE)}>Load more</button>}
    </section>
  );
}
