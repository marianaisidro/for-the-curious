"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { type Answer } from "@/lib/content";
import { cap, isSaved, revote, useUser } from "@/lib/user";
import Composer from "@/app/Composer";
import More from "@/app/More";
import Vote from "@/app/Vote";
import PinMenu from "@/app/PinMenu";
import { HeartIcon } from "@/app/icons";
import Tip from "@/app/Tip";

// First chat: point at Save (desktop: next to the answer; mobile: the ••• menu). Shows once the answer is in.
const CHAT_TIP = [{ target: ".ask-side .vote button:first-child, .ask-menu .icon-btn", title: "Save this topic", text: "Like it? Save it and find it later in your account, under Saved facts." }];

const go = (q: string) => `/ask?q=${encodeURIComponent(q)}`;

function AskInner() {
  const user = useUser();
  const router = useRouter();
  const q = useSearchParams().get("q") ?? "";
  if (!user) return null;

  if (!q) return (
    <section className="hero">
      <title>{"Ask · For the Curious"}</title>
      <div className="heading">
        <h1 className="h1">Ask anything</h1>
        <p className="sub">Type a question, big or small.</p>
      </div>
      <Composer tall onAsk={(v) => router.push(go(v))} />
    </section>
  );
  return <Chat key={q} q={q} />;
}

// Figma "Title" page: Back · title (generated from the first answer) + conversation · Save / Not for me.
function Chat({ q }: { q: string }) {
  const router = useRouter();
  const [first, setFirst] = useState<Answer>();
  const [vote, setVote] = useState<1 | -1 | undefined>(() => (isSaved(q) ? 1 : undefined));
  const cat = first?.category;
  const title = cap(first?.topic ?? q);
  const pick = (v: 1 | -1) => cat && setVote(revote({ text: q, category: cat, title, photo: first?.photo ?? first?.topic }, vote, v));
  return (
    <section className="ask-chat">
      <title>{`${title} · For the Curious`}</title>
      <div className="ask-side">
        <button className="menu-item" aria-label="Back" onClick={() => (history.length > 1 ? router.back() : router.push("/"))}>
          <span className="arrow" aria-hidden>←</span><span className="back-label">Back</span>
        </button>
        {/* Mobile: Save / Not for me move into a ••• menu next to Back. */}
        {cat && <div className="ask-menu"><PinMenu items={[
          { label: vote === 1 ? "Discard" : "Save", icon: <HeartIcon />, checked: vote === 1, on: () => pick(1) },
          { label: "Not for me", checked: vote === -1, on: () => pick(-1) },
        ]} /></div>}
      </div>
      <div className="ask-main">
        <h1 className="h1">{title}</h1>
        <More f={{ text: q }} eager asked onFirst={setFirst} />
      </div>
      <div className="ask-side">{cat && <Vote vote={vote} onChoose={pick} />}</div>
      <Tip id="chat" steps={CHAT_TIP} />
    </section>
  );
}

export default function Ask() {
  return <Suspense><AskInner /></Suspense>;
}
