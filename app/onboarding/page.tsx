"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CATEGORIES, type CategoryId, chipStyle, logout, safeNext, saveUser, usePageBg, useUser } from "@/lib/user";
import { LogOutIcon } from "@/app/icons";

const STYLES = ["Short and fun", "The full story", "A bit of both"];
const WHEN = ["In the morning", "During the day", "Late at night", "It depends"];
const ALL = CATEGORIES.map((c) => c.id);

// First visit (no topics yet): onboarding in 4 steps. After that, the same route is the profile.
export default function Onboarding() {
  const user = useUser(false);
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<CategoryId[]>([]);
  const [style, setStyle] = useState("");
  const [when, setWhen] = useState("");
  const [first, setFirst] = useState(false);
  const [stored, setStored] = useState({ picked: [] as CategoryId[], style: "", when: "" }); // as last saved, to tell if anything changed
  usePageBg(first ? ["art", "tech", "bg", "history"][step] : "bg");
  useEffect(() => {
    if (!user) return;
    setPicked(user.interests); setStyle(user.style ?? ""); setWhen(user.when ?? "");
    setStored({ picked: user.interests, style: user.style ?? "", when: user.when ?? "" }); setFirst(!user.interests.length);
  }, [user]);
  if (!user) return null;

  const toggle = (id: CategoryId) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const topicChips = (all?: boolean) => (
    <div className="chips">
      {CATEGORIES.map((c) => (
        <button key={c.id} className="chip" style={chipStyle(c)} aria-pressed={picked.includes(c.id)} onClick={() => toggle(c.id)}>{c.label}</button>
      ))}
      {all && <button className="chip" aria-pressed={picked.length === ALL.length} onClick={() => setPicked(ALL)}>A bit of everything</button>}
    </div>
  );
  // One answer only; tap it again to clear.
  const single = (opts: string[], v: string, set: (s: string) => void) => (
    <div className="chips">
      {opts.map((o) => <button key={o} className="chip" aria-pressed={v === o} onClick={() => set(v === o ? "" : o)}>{o}</button>)}
    </div>
  );

  if (first) {
    // Skipping anywhere keeps what was answered; with no topics picked you get all of them.
    const finish = () => {
      saveUser({ ...user, interests: picked.length ? picked : ALL, style: style || undefined, when: when || undefined });
      router.push(safeNext(new URLSearchParams(location.search).get("next")));
    };
    const next = () => setStep(step + 1);
    const STEPS = [
      { bg: "art", title: <>Hi {user.name}! Let’s set up your profile</>, sub: "Three quick questions, so your first facts are about you.",
        body: null, cta: "Let’s go", go: next },
      { bg: "tech", title: <>How do you like<br />your facts?</>, sub: "Pick the kind of answer you enjoy.",
        body: single(STYLES, style, setStyle), cta: "Next", go: next },
      { bg: "bg", title: <>What are you most interested in?</>, sub: "Pick as many as you like. You can change them later.",
        body: topicChips(true), cta: "Next", go: next, need: !picked.length },
      { bg: "history", title: <>When do you usually get curious?</>, sub: "So your facts fit your day.",
        body: single(WHEN, when, setWhen), cta: "Start exploring", go: finish },
    ];
    const s = STEPS[step];
    return (
      <section className={`onboarding page-bg-${s.bg}`}>
        <title>{"Welcome · For the Curious"}</title>
        <div className="onboarding-row">
          <span aria-hidden />
          <div className="onboarding-main">
            <div className="heading">
              <h1 className="h1">{s.title}</h1>
              <p className="sub">{s.sub}</p>
            </div>
            {s.body}
            <div className="onboarding-actions">
              {step > 0 && <button className="btn btn-secondary" onClick={() => setStep(step - 1)}><span className="arrow" aria-hidden>←</span> Back</button>}
              <button key={step} className="btn" autoFocus={step > 0} disabled={s.need} onClick={s.go}>
                {s.cta} <span className="arrow" aria-hidden>→</span>
              </button>
            </div>
          </div>
          <button className="btn btn-tertiary skip" onClick={finish}>Skip for now <span className="arrow" aria-hidden>→</span></button>
        </div>
        {/* Three dots for the three questions; the welcome screen shares the first. Topics are needed before step 3. */}
        <nav className="dots" aria-label="Steps">
          {[1, 2, 3].map((d) => (
            <button key={d} aria-label={`Step ${d} of 3`} aria-current={Math.max(step, 1) === d ? "step" : undefined}
              disabled={d === 3 && !picked.length} onClick={() => setStep(d)} />
          ))}
        </nav>
      </section>
    );
  }

  // Profile: every onboarding answer on one page, one scroll. Saved facts have their own page.
  const changed = style !== stored.style || when !== stored.when
    || picked.length !== stored.picked.length || picked.some((p) => !stored.picked.includes(p));
  const save = () => {
    saveUser({ ...user, interests: picked, style: style || undefined, when: when || undefined });
    setStored({ picked, style, when });
  };
  return (
    <section className="hero profile">
      <title>{"Profile preferences · For the Curious"}</title>
      <div className="heading">
        <h1 className="h1">Update your preferences, {user.name}</h1>
        <p className="sub">Change your topics, how you like your facts and when you get curious. We use them to pick your facts.</p>
      </div>
      <div className="profile-group">
        <h2>What are you most interested in?</h2>
        <p className="sub">Pick as many as you like. We still surprise you now and then.</p>
        {topicChips()}
      </div>
      <div className="profile-group">
        <h2>How do you like your facts?</h2>
        <p className="sub">Pick the kind of answer you enjoy.</p>
        {single(STYLES, style, setStyle)}
      </div>
      <div className="profile-group">
        <h2>When do you usually get curious?</h2>
        <p className="sub">So your facts fit your day.</p>
        {single(WHEN, when, setWhen)}
      </div>
      {/* Save shows up only once something changed; Log out sits close under the questions. */}
      <div className="profile-actions">
        {changed && <button className="btn" disabled={!picked.length} onClick={save}>
          {picked.length ? "Save changes" : "Pick at least one topic"}
        </button>}
        <button className="btn btn-tertiary" onClick={() => { logout(); router.push("/login"); }}><LogOutIcon />Log out</button>
      </div>
    </section>
  );
}
