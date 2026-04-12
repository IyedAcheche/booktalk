import Link from "next/link";
import { ChevronDown, Mic, Sparkles } from "lucide-react";

// Short literary fragments that drift softly behind the hero.
const FRAGMENTS = [
  {
    text: "\u201cIt is a truth universally acknowledged\u2026\u201d",
    pos: "top-[9%] left-[4%]",
    size: "text-base md:text-xl lg:text-2xl",
    anim: "animate-drift-a",
  },
  {
    text: "\u201cCall me Ishmael.\u201d",
    pos: "top-[15%] right-[6%]",
    size: "text-lg md:text-2xl lg:text-3xl",
    anim: "animate-drift-b",
  },
  {
    text: "\u201cwe\u2019re all mad here\u201d",
    pos: "top-[56%] left-[3%]",
    size: "text-sm md:text-lg lg:text-xl",
    anim: "animate-drift-c",
  },
  {
    text: "\u201cYou see, but you do not observe.\u201d",
    pos: "bottom-[22%] right-[5%]",
    size: "text-sm md:text-lg lg:text-xl",
    anim: "animate-drift-a",
  },
  {
    text: "\u201cwe beat on, boats against the current\u201d",
    pos: "bottom-[14%] left-[6%]",
    size: "text-sm md:text-lg lg:text-xl",
    anim: "animate-drift-b",
  },
  {
    text: "\u201cbegin each day by telling yourself\u2026\u201d",
    pos: "bottom-[6%] right-[14%]",
    size: "text-sm md:text-base lg:text-lg",
    anim: "animate-drift-c",
  },
];

const GLYPHS = [
  { char: "\u00B6", pos: "top-[14%] left-[22%]", size: "text-7xl md:text-8xl lg:text-9xl", anim: "animate-drift-b" },
  { char: "\u00A7", pos: "bottom-[16%] right-[22%]", size: "text-6xl md:text-7xl lg:text-8xl", anim: "animate-drift-a" },
  { char: "\u201D", pos: "top-[62%] right-[18%]", size: "text-8xl md:text-9xl lg:text-[10rem]", anim: "animate-drift-c" },
];

function GhostBook({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.5"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M10 14 Q17 12 23 15 L23 34 Q17 32 10 34 Z" />
      <path d="M25 15 Q32 12 38 14 L38 30 L42 36 L34 32 L34 34 Q32 33 25 34 Z" />
      <line x1="13" y1="21" x2="20" y2="21" />
      <line x1="13" y1="26" x2="20" y2="26" />
      <line x1="28" y1="21" x2="35" y2="21" />
      <line x1="28" y1="26" x2="34" y2="26" />
    </svg>
  );
}

export default function HeroSection() {
  return (
    <section
      id="top"
      className="relative min-h-screen snap-start overflow-hidden flex items-center justify-center"
    >
      {/* Base radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(70% 55% at 50% 0%, rgba(224,179,68,0.22) 0%, rgba(224,179,68,0.06) 35%, transparent 70%)",
        }}
      />

      {/* Faint ruled-paper horizon */}
      <div className="absolute inset-0 pointer-events-none paper-lines opacity-70" />

      {/* Alive-literature backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {FRAGMENTS.map((f, i) => (
          <span
            key={`frag-${i}`}
            className={[
              "absolute font-serif-display italic whitespace-nowrap",
              "text-parchment/[0.13] will-change-transform",
              f.pos,
              f.size,
              f.anim,
            ].join(" ")}
          >
            {f.text}
          </span>
        ))}

        {GLYPHS.map((g, i) => (
          <span
            key={`glyph-${i}`}
            className={[
              "absolute font-serif-display leading-none select-none",
              "text-parchment/[0.08] will-change-transform",
              g.pos,
              g.size,
              g.anim,
            ].join(" ")}
          >
            {g.char}
          </span>
        ))}

        <GhostBook className="absolute top-[10%] right-[14%] w-40 md:w-56 lg:w-72 h-40 md:h-56 lg:h-72 text-parchment/[0.12] animate-book-float" />
        <GhostBook className="absolute bottom-[8%] left-[10%] w-32 md:w-48 lg:w-64 h-32 md:h-48 lg:h-64 text-parchment/[0.10] animate-book-float-reverse" />
        <GhostBook className="absolute top-[44%] left-[72%] w-24 md:w-32 lg:w-40 h-24 md:h-32 lg:h-40 text-accent/[0.14] animate-holo-shimmer" />

        {/* Bottom vignette into next section */}
        <div
          className="absolute inset-x-0 bottom-0 h-40 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, #0b0b0e 100%)",
          }}
        />
      </div>

      {/* Hero content */}
      <div className="relative w-full max-w-6xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900/70 px-3 py-1 text-xs text-text-secondary mb-6">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          Voice-first conversations with the classics
        </div>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-balance mb-6 leading-[1.02]">
          Every book is a{" "}
          <span className="text-accent">conversation</span>.
        </h1>
        <p className="max-w-2xl lg:max-w-3xl mx-auto text-lg md:text-xl text-text-secondary text-balance mb-10">
          Pick a classic. Ask a question. Hear the author answer in their own
          voice — grounded in the actual pages.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="#library"
            className="rounded-full bg-accent hover:bg-accent-hover text-black font-semibold px-6 py-3 transition"
          >
            Browse the library
          </Link>
          <Link
            href="#how"
            className="rounded-full border border-ink-600 hover:border-accent hover:text-accent px-6 py-3 transition flex items-center gap-2"
          >
            <Mic className="w-4 h-4" />
            How voice mode works
          </Link>
        </div>
      </div>

      {/* Scroll cue */}
      <Link
        href="#library"
        aria-label="Scroll to library"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-text-muted hover:text-accent transition animate-float"
      >
        <ChevronDown className="w-6 h-6" />
      </Link>
    </section>
  );
}
