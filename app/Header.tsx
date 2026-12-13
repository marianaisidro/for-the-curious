"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NEW_SAVED, type User, getUser, logout } from "@/lib/user";
import { ExploreIcon, FeedIcon, HeartIcon, HomeIcon, LogOutIcon, ProfileIcon } from "./icons";

export default function Header() {
  const path = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [dot, setDot] = useState(false); // first save, not yet seen in Saved facts
  useEffect(() => { setUser(getUser()); setOpen(false); }, [path]);
  useEffect(() => {
    if (path === "/saved" && localStorage.getItem(NEW_SAVED)) localStorage.setItem(NEW_SAVED, "0");
    const check = () => setDot(localStorage.getItem(NEW_SAVED) === "1");
    check();
    addEventListener(NEW_SAVED, check);
    return () => removeEventListener(NEW_SAVED, check);
  }, [path]);
  useEffect(() => { // focus ring only for keyboard users: a tap or click turns it off, any key turns it back on
    const html = document.documentElement;
    const pointer = () => { html.dataset.pointer = ""; };
    const key = () => { delete html.dataset.pointer; };
    addEventListener("pointerdown", pointer, true);
    addEventListener("keydown", key, true);
    return () => { removeEventListener("pointerdown", pointer, true); removeEventListener("keydown", key, true); };
  }, []);
  useEffect(() => { // close the account menu on any click outside it
    if (!open) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest(".header-end")) setOpen(false); };
    addEventListener("pointerdown", close);
    return () => removeEventListener("pointerdown", close);
  }, [open]);
  const inApp = !!user?.interests.length; // signed in and done with onboarding
  const tab = (href: string, label: string, icon: React.ReactNode) => (
    <Link href={href} className={path === href ? "active" : ""} aria-current={path === href ? "page" : undefined}>{icon}{label}</Link>
  );

  return (
    <header className="header">
      <Link href="/" className="logo" aria-label="For the Curious, home">
        <picture>
          {inApp && <source media="(max-width: 760px)" srcSet="/mark.svg" />}
          <img src="/logo.svg" alt="For the Curious" className={inApp ? "mark" : undefined} />
        </picture>
      </Link>
      {/* Signed out: only the landing page shows the two entry points. */}
      {!user && path === "/login" && (
        <div className="header-actions">
          <Link href="/signup" className="btn">Get started</Link>
          <Link href="/signup" className="btn btn-secondary">Log in</Link>
        </div>
      )}
      {inApp && (
        <>
          <nav className="nav" aria-label="Primary">
            {tab("/", "Home", <HomeIcon />)}
            {tab("/explore", "Explore", <ExploreIcon />)}
            {tab("/feed", "Feed", <FeedIcon />)}
          </nav>
          <div className="header-end"
            onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); } }}>
            <button className="avatar" aria-label={dot ? "Your account, new saved fact" : "Your account"} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              {user.name.charAt(0).toUpperCase()}
              {dot && <span className="new-dot" aria-hidden />}
            </button>
            {open && (
              <div role="menu" className="menu account-menu">
                <strong>{user.name}</strong>
                <Link role="menuitem" href="/saved" autoFocus><HeartIcon />Saved facts{dot && <span className="new-dot" aria-hidden />}</Link>
                <Link role="menuitem" href="/onboarding"><ProfileIcon />Profile preferences</Link>
                <button role="menuitem" onClick={() => { logout(); setUser(null); router.push("/login"); }}><LogOutIcon />Log out</button>
              </div>
            )}
          </div>
        </>
      )}
    </header>
  );
}
