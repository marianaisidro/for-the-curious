"use client";
import { useEffect, useState } from "react";

type Pic = { url: string; name: string; profile: string; unsplash: string } | null;

// Same search = one request per visit.
const cache = new Map<string, Promise<Pic>>();
const find = (q: string) => {
  if (!cache.has(q)) cache.set(q, fetch(`/api/photo/${encodeURIComponent(q.toLowerCase())}`).then((r) => r.json()).catch(() => null));
  return cache.get(q)!;
};

// The fact's photo from Unsplash, with the photographer's credit. Empty space while it loads; no photo = no space
// (only what sits on top of it, like the modal's close button, stays).
// img: keeps the photo's own height (cards without a set height). credit=false only where the photo sits inside a link.
export function Photo({ q, className, style, img, credit = true, children }:
  { q: string; className?: string; style?: React.CSSProperties; img?: boolean; credit?: boolean; children?: React.ReactNode }) {
  const [pic, setPic] = useState<Pic | undefined>(); // undefined = still loading, null = there is none
  useEffect(() => { let on = true; find(q).then((p) => on && setPic(p)); return () => { on = false; }; }, [q]);
  const src = pic?.url;
  if (pic === null) return children ? <div className={`${className ?? ""} no-photo`}>{children}</div> : null;
  return (
    <div className={`photo ${className ?? ""}`} style={{ ...style, backgroundImage: src && `url(${src})` }}>
      {img && src && <img src={src} alt="" />}
      {children}
      {pic && credit && (
        <span className="photo-credit">
          Photo by <a href={pic.profile} target="_blank" rel="noreferrer">{pic.name}</a> on <a href={pic.unsplash} target="_blank" rel="noreferrer">Unsplash</a>
        </span>
      )}
    </div>
  );
}
