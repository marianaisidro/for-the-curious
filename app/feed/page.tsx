"use client";
import Link from "next/link";
import { usePageBg, useUser } from "@/lib/user";

// Not in the MVP: a placeholder page.
export default function Feed() {
  const user = useUser();
  usePageBg("world");
  if (!user) return null;
  return (
    <section className="onboarding page-bg-world">
      <title>{"Feed · For the Curious"}</title>
      <div className="onboarding-main">
        <div className="heading">
          <h1 className="h1">Coming soon</h1>
          <p className="sub">Soon you’ll see the facts your friends save and share.</p>
        </div>
        <div className="row-actions">
          <Link href="/" className="btn">Go to Home <span className="arrow" aria-hidden>→</span></Link>
          <Link href="/explore" className="btn btn-secondary">Explore <span className="arrow" aria-hidden>→</span></Link>
        </div>
      </div>
    </section>
  );
}
