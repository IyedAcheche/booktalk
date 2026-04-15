"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import Logo from "./Logo";

interface NavbarClientProps {
  isAuthed: boolean;
  userEmail?: string | null;
}

const SECTION_LINKS = [
  { href: "/#library", id: "library", label: "Library" },
  { href: "/#how", id: "how", label: "How it works" },
] as const;

export default function NavbarClient({ isAuthed, userEmail }: NavbarClientProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Scroll-aware background: transparent over the hero, solid once you move.
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight whichever section is currently centered in the viewport.
  useEffect(() => {
    const targets = SECTION_LINKS
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          setActiveId(visible.target.id);
        } else if (window.scrollY < 80) {
          setActiveId(null);
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0.1, 0.5, 1] }
    );

    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <header
      className={clsx(
        "sticky top-0 z-30 transition-all duration-300",
        scrolled
          ? "bg-ink-950/85 backdrop-blur-md border-b border-ink-800/80 shadow-[0_1px_0_rgba(224,179,68,0.06)]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 group rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          aria-label="Booktalk home"
        >
          <Logo size={30} withWordmark />
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          {SECTION_LINKS.map((link) => {
            const active = activeId === link.id;
            return (
              <Link
                key={link.id}
                href={link.href}
                className={clsx(
                  "relative px-3 py-1.5 rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60",
                  active
                    ? "text-text-primary"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                <span className="hidden sm:inline">{link.label}</span>
                <span className="sm:hidden">
                  {link.id === "library" ? "Library" : "How"}
                </span>
                <span
                  aria-hidden
                  className={clsx(
                    "pointer-events-none absolute left-3 right-3 -bottom-0.5 h-px rounded-full bg-accent transition-opacity duration-300",
                    active ? "opacity-100" : "opacity-0"
                  )}
                />
              </Link>
            );
          })}

          <span
            aria-hidden
            className="mx-2 hidden sm:inline-block h-5 w-px bg-ink-700/80"
          />

          {isAuthed ? (
            <div className="flex items-center gap-2">
              {userEmail && (
                <span
                  className="hidden md:inline text-xs text-text-muted truncate max-w-[160px]"
                  title={userEmail}
                >
                  {userEmail}
                </span>
              )}
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="rounded-full border border-ink-600 px-4 py-1.5 text-text-primary hover:border-accent hover:text-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                >
                  Sign out
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-accent hover:bg-accent-hover text-ink-950 font-semibold px-4 py-1.5 shadow-[0_0_24px_rgba(224,179,68,0.25)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
