"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { type Feed, lastBatch, nextBatch } from "@/lib/content";
import { useRouter } from "next/navigation";
import { Photo } from "../Photo";
import Loader from "../Loader";
import { CATEGORIES, type CategoryId, NUDGE, category, chipStyle, getTaste, isSaved, rate, revote, useMedia, useUser } from "@/lib/user";
import PinMenu from "@/app/PinMenu";
import More from "@/app/More";
import Vote from "@/app/Vote";
import { CloseIcon, HeartIcon } from "@/app/icons";
import Tip from "@/app/Tip";

type Fact = Feed["facts"][number];

// First visit to Explore: how to save (and on mobile, how to read more). Shown once the first card is in.
const TIP = [{ target: ".pin .pin-menu", title: "Save the ones you love", text: "Open ••• on a card to save it, or tell us it’s not for you." }];
const TIP_MOBILE = [
  { target: ".swipe-unit .card", title: "Save the ones you love", text: "Swipe right to save a fact, left to pass." },
  { target: ".swipe-unit .swipe-caption", title: "Want to know more?", text: "Tap the card or scroll down to read more about it." },
];

// Filters survive in-app navigation for 2 minutes after leaving Explore. A refresh clears them (module memory).
const KEEP = 2 * 60 * 1000;
let lastFilter = { cats: [] as CategoryId[], leftAt: 0 };

// Next keeps visited pages alive (Activity), so coming back would show the same cards.
// A new key on every link visit starts Explore fresh with new cards; back/forward still restores where you were.
export default function Explore() {
  return <ExploreFresh key={useRouter().bfcacheId} />;
}

function ExploreFresh() {
  const user = useUser();
  const mobile = useMedia("(max-width: 760px)");
  const [facts, setFacts] = useState<Fact[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cats, setCats] = useState<CategoryId[]>([]); // none picked = all
  useEffect(() => { // the clock is read after render, never during it (Next.js prerender)
    if (Date.now() - lastFilter.leftAt < KEEP) setCats(lastFilter.cats);
    return () => { lastFilter.leftAt = Date.now(); };
  }, []);
  const pick = (next: CategoryId[]) => { lastFilter.cats = next; setCats(next); };
  const busy = useRef(false); // one batch at a time (also covers React's double effects in dev)

  const load = useCallback(() => {
    if (!user || busy.current) return;
    busy.current = true;
    setLoading(true);
    setError("");
    nextBatch(user.interests, getTaste())
      .then((f) => {
        // Real content never repeats; design-mode samples do, on purpose.
        setFacts((prev) => [...prev, ...(f.ai ? f.facts.filter((x) => !prev.some((p) => p.text === x.text)) : f.facts)]);
      })
      // First batch failed (quota, outage): show your last batch rather than an error.
      .catch((e: Error) => setFacts((prev) => {
        const last = prev.length ? null : lastBatch();
        if (!last) { setError(e.message); return prev; }
        return last.facts;
      }))
      .finally(() => { busy.current = false; setLoading(false); });
  }, [user]);
  useEffect(load, [load]);

  if (!user) return null;
  return (
    <section className="section explore">
      <title>{"Explore · For the Curious"}</title>
      <div className="heading">
        <h1 className="h1">Explore</h1>
        <p className="sub">{mobile ? "Swipe right to save, left to pass." : "Facts picked for you. Save the ones you love."}</p>
      </div>
      {!mobile && (
        <div className="chips explore-chips" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => (
            <button key={c.id} className="chip" aria-pressed={cats.includes(c.id)} style={chipStyle(c)}
              onClick={() => pick(cats.includes(c.id) ? cats.filter((x) => x !== c.id) : [...cats, c.id])}>{c.label}</button>
          ))}
        </div>
      )}
      {/* The error only shows when there is nothing to look at. A failed "more" in the background stays quiet:
          on desktop Load more is the retry, on mobile the error shows once the stack runs out. */}
      {error && !facts.length ? <ErrorState error={error} retry={load} />
        : mobile ? <Stack facts={facts} needMore={load} error={error} />
        : <Grid facts={facts} cats={cats} />}
      {!mobile && facts.length > 0 && (loading ? <Loader text={false} /> : <>
        {error && <p className="small" role="alert">{error}</p>} {/* only after you click Load more */}
        <button className="btn" onClick={load}>Load more</button>
      </>)}
      {mobile ? <Tip key="m" id="explore-mobile" steps={TIP_MOBILE} /> : <Tip key="d" id="explore" steps={TIP} />}
    </section>
  );
}

// Desktop: 3 columns (2 on narrow screens), filled left to right so new batches only add to the bottom.
// Art alternates tall / short like a checkerboard (Figma: 372 / 250).
function Grid({ facts, cats }: { facts: Fact[]; cats: CategoryId[] }) {
  const [vote, setVote] = useState<Record<number, 1 | -1>>({});
  const [shown, setShown] = useState<number | null>(null); // fact open in the modal
  const cols = useMedia("(min-width: 1100px)") ? 3 : 2;

  const voteOf = (i: number) => vote[i] ?? (isSaved(facts[i].text) ? 1 : undefined); // saved earlier = already Saved
  function choose(i: number, v: 1 | -1) {
    const next = revote({ text: facts[i].text, category: facts[i].category }, voteOf(i), v);
    setVote((s) => { const n = { ...s }; if (next) n[i] = next; else delete n[i]; return n; });
  }

  if (!facts.length) return <Loader className="loader-page" />;
  // Positions, not fact indexes, decide the column, so hidden facts leave no gaps.
  const shownIdx = facts.map((_, i) => i).filter((i) => vote[i] !== -1 && (!cats.length || cats.includes(facts[i].category)));
  if (!shownIdx.length) return <p className="small">No facts in these categories yet. Try Load more.</p>;
  return (
    <>
      <div className="pins">
        {Array.from({ length: cols }, (_, c) => (
          <div key={c} className="pins-col">
            {shownIdx.map((i, j) => { const f = facts[i]; return j % cols !== c ? null : (
              <article key={i} className="card pin" style={chipStyle(category(f.category))}
                onClick={(e) => { if (!(e.target as HTMLElement).closest(".pin-menu, a")) setShown(i); }}>
                <div className="card-head">
                  <div className="card-stack">
                    <span className="chip tag">{category(f.category).label}</span>
                    <p className="card-title">{f.text}</p>
                  </div>
                  <PinMenu items={[
                    { label: voteOf(i) === 1 ? "Discard" : "Save", icon: <HeartIcon />, checked: voteOf(i) === 1, on: () => choose(i, 1) },
                    { label: "Not for me", checked: voteOf(i) === -1, on: () => choose(i, -1) },
                  ]} />
                </div>
                <Photo className="card-art" q={f.photo ?? f.text} img style={(Math.floor(j / cols) + c) % 2 ? { height: 250 } : { aspectRatio: "1" }} />
                <button className="btn btn-tertiary" aria-haspopup="dialog">How does that work? <span className="arrow" aria-hidden>→</span></button>
              </article>
            ); })}
          </div>
        ))}
      </div>
      {shown !== null && <FactModal f={facts[shown]} vote={voteOf(shown)} onClose={() => setShown(null)}
        onChoose={(v) => choose(shown, v)} />}
    </>
  );
}

// Desktop: the fact and its conversation in a modal (native <dialog>: Escape, focus trap, backdrop).
function FactModal({ f, vote, onClose, onChoose }: { f: Fact; vote?: 1 | -1; onClose: () => void; onChoose: (v: 1 | -1) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const c = category(f.category);
  return (
    <dialog ref={ref} className="fact-modal" aria-label={f.text} onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}> {/* click on the backdrop */}
      <div className="fact-modal-body">
        <Photo className="modal-art" q={f.photo ?? f.text}>
          <button className="icon-btn modal-close" aria-label="Close" onClick={() => ref.current?.close()}><CloseIcon size={20} /></button>
        </Photo>
        <div className="modal-head">
          <div className="card-stack">
            <span className="chip tag" style={{ background: c.color }}>{c.label}</span>
            <h2 className="card-title">{f.text}</h2>
          </div>
          <Vote vote={vote} onChoose={onChoose} />
        </div>
        <More f={f} eager />
      </div>
    </dialog>
  );
}

// Mobile: one card at a time. Swipe right = save, left = pass (Pass/Save do the same).
// The conversation below the card is part of it: swiping anywhere on either moves both.
const ErrorState = ({ error, retry }: { error: string; retry: () => void }) => (
  <div className="error-state" role="alert">
    <p className="sub">{error}</p>
    <button className="btn btn-secondary" onClick={retry}>Try again</button>
  </div>
);

function Stack({ facts, needMore, error }: { facts: Fact[]; needMore: () => void; error: string }) {
  const [pos, setPos] = useState(0);
  const [dx, setDx] = useState(0);
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0);
  const start = useRef<number | null>(null);
  const dragged = useRef(false); // a swipe also fires a click at the end; ignore that one
  const unit = useRef<HTMLDivElement>(null);
  // Tap the card = open it: scroll to its conversation (which loads once it is on screen).
  const open = () => unit.current?.querySelector(".more")?.scrollIntoView({ behavior: "smooth", block: "start" });
  useEffect(() => { if (facts.length - pos < 2) needMore(); }, [pos, facts.length, needMore]);

  const top = facts[pos];
  const [, rerender] = useState(0); // after Discard, so the menu shows Save again
  function fling(dir: 1 | -1) {
    if (!top || leaving) return;
    setLeaving(dir);
    setTimeout(() => { if (dir === -1) rate(top.category, NUDGE.pass); else if (!isSaved(top.text)) revote({ text: top.text, category: top.category }, undefined, 1); setPos((p) => p + 1); setDx(0); setLeaving(0); scrollTo({ top: 0 }); }, 250);
  }

  if (!top) return error ? <ErrorState error={error} retry={needMore} /> : <Loader className="loader-page" />;
  const x = leaving ? leaving * 600 : dx;
  const dir = leaving || (dx > 30 ? 1 : dx < -30 ? -1 : 0); // which way the card is going
  return (
    <div className="stack">
      {facts[pos + 1] && <Card f={facts[pos + 1]} behind />}
      {/* Figma: the label stays put at the card's middle, on the side the card is going to. */}
      {dir === 1 && <span className="swipe-badge like" aria-hidden><HeartIcon />Save</span>}
      {dir === -1 && <span className="swipe-badge pass" aria-hidden>Not for me</span>}
      <div className="swipe-unit" ref={unit}
        style={{ transform: `translateX(${x}px) rotate(${x / 20}deg)`, transition: start.current === null ? "transform 0.25s" : "none" }}
        onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("input, textarea, button, a")) { start.current = e.clientX; dragged.current = false; } }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          const d = e.clientX - start.current;
          if (Math.abs(d) > 8 && !e.currentTarget.hasPointerCapture(e.pointerId)) { dragged.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
          setDx(d);
        }}
        onPointerUp={() => { start.current = null; if (Math.abs(dx) > 100) fling(dx > 0 ? 1 : -1); else setDx(0); }}
        onPointerCancel={() => { start.current = null; setDx(0); }}>
        <Card f={top}
          menu={<PinMenu items={[
            isSaved(top.text) // already saved: Discard unsaves it and the card stays
              ? { label: "Discard", icon: <HeartIcon />, checked: true, on: () => { revote({ text: top.text, category: top.category }, 1, 1); rerender((n) => n + 1); } }
              : { label: "Save", icon: <HeartIcon />, on: () => fling(1) },
            { label: "Not for me", on: () => fling(-1) },
          ]} />}
          // Keyboard alternative to swiping.
          tabIndex={0} aria-label={`${top.text} Press Enter to learn more, right arrow to save, left arrow to pass.`}
          onClick={() => { if (!dragged.current) open(); }}
          onKeyDown={(e) => { if (e.key === "Enter") open(); if (e.key === "ArrowRight") fling(1); if (e.key === "ArrowLeft") fling(-1); }} />
        <More key={pos} f={top} />
      </div>
    </div>
  );
}

// Mobile swipe card, in the same style as the desktop cards.
function Card({ f, behind, menu, ...rest }: { f: Fact; behind?: boolean; menu?: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const c = category(f.category);
  return (
    <article className={`card swipe${behind ? " behind" : ""}`} aria-hidden={behind} {...rest} style={{ background: c.color }}>
      <div className="card-head">
        <div className="card-stack">
          <span className="chip tag">{c.label}</span>
          <p className="card-title">{f.text}</p>
        </div>
        {menu}
      </div>
      <Photo className="card-art" q={f.photo ?? f.text} /> {/* fills what the title leaves; tap anywhere on the card to open it */}
      <p className="swipe-caption">Scroll down to learn more</p>
    </article>
  );
}
