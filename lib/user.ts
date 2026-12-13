"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export { CATEGORIES, category, chipStyle, type CategoryId } from "./categories";
import type { CategoryId } from "./categories";

// style / when: onboarding answers, kept for when the prompts use them (not read anywhere yet).
export type User = { name: string; interests: CategoryId[]; style?: string; when?: string };

// ponytail: fake login in localStorage, swap for real auth + DB once the frontend is final.
const KEY = "ftc-user";
export const getUser = (): User | null => JSON.parse(localStorage.getItem(KEY) ?? "null");
export const saveUser = (u: User) => localStorage.setItem(KEY, JSON.stringify(u));
export const logout = () => localStorage.removeItem(KEY);

// For pages that need an account: no user → /login, no interests → /onboarding,
// both coming back here afterwards via ?next.
export function useUser(needsInterests = true) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  useEffect(() => {
    const u = getUser();
    const next = `?next=${encodeURIComponent(location.pathname + location.search)}`;
    if (!u) router.replace("/login" + next);
    else if (needsInterests && !u.interests.length) router.replace("/onboarding" + next);
    else setUser(u);
  }, [router, needsInterests]);
  return user;
}

// Only allow same-site paths as redirect targets.
export const safeNext = (next: string | null) => (next?.startsWith("/") && !next.startsWith("//") ? next : "/");

// Taste per category, built from what you do with facts in Explore. The deeper the engagement, the bigger the nudge.
// Saved with the account on this device; guests keep them only until the browser closes.
export type Taste = Partial<Record<CategoryId, number>>;
const TASTE_KEY = "ftc-taste";
const tasteStore = () => (getUser() ? localStorage : sessionStorage);
export const getTaste = (): Taste => JSON.parse(tasteStore().getItem(TASTE_KEY) ?? "{}");
export const NUDGE = { open: 1, ask: 2, save: 3, pass: -3 } as const;
export function rate(id: CategoryId, delta: number) {
  const t = getTaste();
  t[id] = (t[id] ?? 0) + delta;
  tasteStore().setItem(TASTE_KEY, JSON.stringify(t));
}
// Saved facts and questions, listed on the profile. Same storage rules as taste.
export type Saved = { text: string; category: CategoryId; title?: string; photo?: string }; // photo = Unsplash search
const SAVED_KEY = "ftc-saved";
export const getSaved = (): Saved[] => JSON.parse(tasteStore().getItem(SAVED_KEY) ?? "[]");
export const isSaved = (text: string) => getSaved().some((s) => s.text === text);
// The very first save puts a dot on the account menu so you know where saved facts live; opening Saved clears it.
export const NEW_SAVED = "ftc-saved-dot"; // "1" = show the dot, "0" = seen
export function setSaved(item: Saved, on: boolean) {
  if (on && !localStorage.getItem(NEW_SAVED)) { localStorage.setItem(NEW_SAVED, "1"); dispatchEvent(new Event(NEW_SAVED)); }
  const rest = getSaved().filter((s) => s.text !== item.text);
  tasteStore().setItem(SAVED_KEY, JSON.stringify(on ? [item, ...rest] : rest));
}

// Save (1) or Not for me (-1): takes back the earlier choice; picking the same one again undoes it.
// Saving also keeps the item for the profile. Returns the new vote.
export function revote(item: Saved, prev: 1 | -1 | undefined, v: 1 | -1) {
  const nudge = (x: 1 | -1) => (x === 1 ? NUDGE.save : NUDGE.pass);
  if (prev) rate(item.category, -nudge(prev));
  const next = prev === v ? undefined : v;
  if (next) rate(item.category, nudge(next));
  setSaved(item, next === 1);
  return next;
}

// Full-page colour (onboarding steps, Feed): the whole page, footer included. An effect, not CSS :has(),
// because Next keeps the previous page in the DOM (hidden) for a while after navigating.
// A shuffled copy (Fisher–Yates). Landing and sign up show the categories in a new order on every visit.
export function shuffled<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Chip rows on the landing and sign up: the picked chip slides to the first spot (mobile: the row scrolls; desktop: nothing to scroll).
export function useChipScroll(row: React.RefObject<HTMLElement | null>, picked: number) {
  useEffect(() => {
    const el = row.current, chip = el?.children[picked] as HTMLElement | undefined;
    if (el && chip) el.scrollTo({ left: chip.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: "smooth" });
  }, [row, picked]);
}

export function usePageBg(color: string) {
  useEffect(() => {
    document.body.style.background = `var(--${color})`;
    return () => { document.body.style.background = ""; };
  }, [color]);
}

export const useMedia = (q: string) => useSyncExternalStore(
  (cb) => { const m = matchMedia(q); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
  () => matchMedia(q).matches,
  () => false,
);

// Titles always start with a capital letter (the AI topic or the typed question may not).
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
