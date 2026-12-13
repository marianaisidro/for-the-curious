"use client";
import { HeartIcon } from "./icons";

// Save / Not for me side by side (Figma: Ask answer and fact modal). The picked one gets a darker background and a note below.
export default function Vote({ vote, onChoose }: { vote?: 1 | -1; onChoose: (v: 1 | -1) => void }) {
  return (
    <div className="vote">
      <div role="group" aria-label="Rate this topic">
        <button className="menu-item" aria-pressed={vote === 1} onClick={() => onChoose(1)}>
          <HeartIcon />Save
        </button>
        <button className="menu-item" aria-pressed={vote === -1} onClick={() => onChoose(-1)}>Not for me</button>
      </div>
      {vote && <p role="status">{vote === 1 ? "Saved. We’ll show you more of this kind of facts." : "Noted! We’ll show you less of this kind of content"}</p>}
    </div>
  );
}
