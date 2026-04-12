import { BOOKS } from "@/lib/books";
import BookCarousel from "./BookCarousel";

export default function LibrarySection() {
  return (
    <section
      id="library"
      className="relative snap-start scroll-mt-16 min-h-screen flex flex-col justify-center overflow-hidden"
    >
      {/* Subtle radial glow for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(60% 50% at 50% 40%, rgba(224,179,68,0.10) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-6 w-full text-center pt-20 md:pt-24">
        <p className="text-xs uppercase tracking-[0.25em] text-accent/80 mb-3">
          the library
        </p>
        <h2 className="font-serif-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-balance leading-[1.05]">
          Six voices.{" "}
          <span className="text-parchment">Eighteen centuries.</span>
        </h2>
        <p className="text-text-secondary text-base md:text-lg max-w-xl mx-auto mt-5">
          Swipe through the shelf. Every cover is a doorway.
        </p>
      </div>

      <div className="relative flex-1 flex items-center">
        <BookCarousel books={BOOKS} />
      </div>

      {/* Soft fade into the next section */}
      <div
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, #0b0b0e 100%)",
        }}
      />
    </section>
  );
}
