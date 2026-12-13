"use client";
import { useEffect, useState } from "react";
import { MoreIcon } from "@/app/icons";

// "•••" button with a small menu (Figma "Options Menu"): Save / Not for me on Explore, Discard on Saved Facts.
export type MenuItem = { label: string; icon?: React.ReactNode; checked?: boolean; on: () => void };

export default function PinMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { // close on any click outside it
    if (!open) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest(".pin-menu")) setOpen(false); };
    addEventListener("pointerdown", close);
    return () => removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <div className="pin-menu" onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); } }}>
      <button className="icon-btn" aria-label="More options" aria-haspopup="menu" aria-expanded={open}
        onClick={() => setOpen(!open)}><MoreIcon /></button>
      {open && (
        <div role="menu" className="menu">
          {items.map((it, i) => (
            <button key={it.label} role="menuitemcheckbox" aria-checked={!!it.checked} autoFocus={i === 0}
              onClick={() => { setOpen(false); it.on(); }}>
              {it.icon}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
