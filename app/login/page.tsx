"use client";
import { useEffect, useState } from "react";
import { category } from "@/lib/user";
import type { CategoryId } from "@/lib/categories";

// Landing (signed out): photo, headline and a sample chat that plays itself out.
// The chat types itself out, then moves on to the next category, on loop. The chips jump to one.
// Every answer is a real, checked fact. `true` = the visitor. Order = CATEGORIES order.
const DEMOS: { id: CategoryId; chat: [me: boolean, text: string][] }[] = [
  { id: "art", chat: [
    [true, "Why is the Mona Lisa so famous?"],
    [false, "Partly because it was stolen. In 1911 it vanished from the Louvre, and the theft made headlines around the world."],
    [true, "Did they get it back?"],
    [false, "Yes, in 1913, when the thief tried to sell it to an art dealer in Florence."],
    [true, "Who took it?"],
    [false, "Vincenzo Peruggia, a former Louvre worker who believed the painting belonged in Italy."],
  ] },
  { id: "history", chat: [
    [true, "Did people in the Middle Ages think the Earth was flat?"],
    [false, "Mostly not. Educated Europeans knew it was round, as Greek scholars had shown centuries before."],
    [true, "Since when did anyone know?"],
    [false, "Around 240 BC, Eratosthenes even estimated its size using shadows in two Egyptian cities."],
    [true, "So where did the flat Earth story come from?"],
    [false, "Largely from 19th century writers who exaggerated it."],
  ] },
  { id: "mind", chat: [
    [true, "How much energy does my brain use?"],
    [false, "Around 20% of your body's energy, even though it is only about 2% of your body weight."],
    [true, "Does thinking hard burn more?"],
    [false, "Only a little. Most of that energy keeps the brain running all the time, even at rest."],
  ] },
  { id: "science", chat: [
    [true, "Why is the sky blue?"],
    [false, "Sunlight has every colour in it. Air scatters short blue waves much more than red ones."],
    [true, "So blue comes from everywhere?"],
    [false, "Exactly. Scattered blue light reaches your eyes from all over the sky."],
    [true, "Then why are sunsets red?"],
    [false, "At sunset light crosses much more air, so most of the blue is scattered away before it gets to you."],
  ] },
  { id: "nature", chat: [
    [true, "Is it true an octopus has three hearts?"],
    [false, "Yes. Two pump blood through the gills, the third sends it around the body."],
    [true, "Wait, why three?"],
    [false, "Their blood carries oxygen with a copper-based protein, which is less efficient, so it needs the extra push."],
    [true, "And the colour?"],
    [false, "Blue. That same copper protein turns blue when it picks up oxygen."],
  ] },
  { id: "world", chat: [
    [true, "How many languages are spoken in the world?"],
    [false, "About 7,000 living languages."],
    [true, "Where are the most?"],
    [false, "Papua New Guinea. It has over 800, more than any other country."],
  ] },
  { id: "tech", chat: [
    [true, "Why do we call computer problems bugs?"],
    [false, "Engineers already used the word for faults in the 1800s. Thomas Edison wrote about bugs in his inventions."],
    [true, "What about the moth story?"],
    [false, "In 1947 a team working on the Harvard Mark II found a real moth in a relay and taped it into their logbook."],
  ] },
  { id: "everyday", chat: [
    [true, "Why do onions make you cry?"],
    [false, "Cutting one breaks its cells, and that sets off a reaction that releases an irritating gas."],
    [true, "And the tears?"],
    [false, "Your eyes make them to wash the gas away."],
    [true, "Any way to avoid it?"],
    [false, "Chill the onion first. Cold slows the reaction, so less gas reaches your eyes."],
  ] },
];

export default function Landing() {
  const [demo, setDemo] = useState(0);
  const [done, setDone] = useState(false); // last bubble has appeared
  const d = DEMOS[demo];
  const pick = (i: number) => { setDone(false); setDemo(i); };
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => pick((demo + 1) % DEMOS.length), 3500);
    return () => clearTimeout(t);
  }, [done, demo]);
  return (
    <section className="page-pad">
      <title>{"For the Curious"}</title>
      <div className="promo" style={{ "--accent": category(d.id).color } as React.CSSProperties}>
        <div className="promo-copy">
          <h1 className="promo-title">Ask anything.<br />Get the why.</h1>
          <div className="promo-chips" role="group" aria-label="Sample conversations">
            {DEMOS.map((x, i) => (
              <button key={x.id} className="chip" aria-pressed={i === demo} onClick={() => pick(i)}
                style={{ "--c": category(x.id).color } as React.CSSProperties}>{category(x.id).label}</button>
            ))}
          </div>
        </div>
        {/* key restarts the animation when you switch topic */}
        <ol key={d.id} className="promo-chat" aria-label={`Sample conversation about ${category(d.id).label}`}>
          {d.chat.map(([me, text], i) => (
            <li key={i} className={me ? "me" : "app"} style={{ "--n": i } as React.CSSProperties}
              onAnimationEnd={i === d.chat.length - 1 ? () => setDone(true) : undefined}><span>{text}</span></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
