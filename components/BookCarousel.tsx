"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import type { Book } from "@/lib/types";

interface BookCarouselProps {
  books: Book[];
}

/**
 * Coverflow-style carousel: horizontal native scroll with scroll-snap,
 * while a rAF-throttled scroll handler applies perspective + rotateY +
 * scale to each card based on its distance from the container center.
 * Works with swipe (touch), trackpad, scrollwheel, or the chevron buttons.
 */
export default function BookCarousel({ books }: BookCarouselProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(
    Math.floor(books.length / 2)
  );

  const update = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const rect = scroller.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;

    let closestIdx = 0;
    let closestDist = Infinity;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;
      const cRect = card.getBoundingClientRect();
      const cCenter = cRect.left + cRect.width / 2;
      const dist = cCenter - centerX;
      const absDist = Math.abs(dist);
      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = i;
      }

      // Normalize by roughly a third of the viewport so the effect peaks
      // at ~one card-width away and saturates gracefully beyond that.
      const rel = Math.max(-1.4, Math.min(1.4, dist / (rect.width * 0.32)));
      const rotY = -rel * 38;
      const scale = 1 - Math.min(0.38, Math.abs(rel) * 0.28);
      const tz = -Math.abs(rel) * 160;
      const opacity = 1 - Math.min(0.65, Math.abs(rel) * 0.48);

      card.style.transform = `translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`;
      card.style.opacity = String(opacity);
      card.style.zIndex = String(100 - Math.round(absDist / 8));
    });

    setActiveIndex(closestIdx);
  }, []);

  const scrollToIndex = useCallback(
    (i: number, behavior: ScrollBehavior = "smooth") => {
      const card = cardRefs.current[i];
      const scroller = scrollRef.current;
      if (!card || !scroller) return;
      const cRect = card.getBoundingClientRect();
      const sRect = scroller.getBoundingClientRect();
      const target =
        scroller.scrollLeft +
        (cRect.left - sRect.left) -
        (sRect.width - cRect.width) / 2;
      scroller.scrollTo({ left: target, behavior });
    },
    []
  );

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId != null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        update();
      });
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Center the middle book on mount without a scroll animation.
    requestAnimationFrame(() => {
      scrollToIndex(Math.floor(books.length / 2), "auto");
      update();
    });

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [books.length, scrollToIndex, update]);

  // Keyboard nav when focused.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollToIndex(Math.min(books.length - 1, activeIndex + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollToIndex(Math.max(0, activeIndex - 1));
      }
    }
    const el = scrollRef.current;
    el?.addEventListener("keydown", onKey);
    return () => el?.removeEventListener("keydown", onKey);
  }, [activeIndex, books.length, scrollToIndex]);

  return (
    <div className="relative w-full">
      <button
        onClick={() => scrollToIndex(Math.max(0, activeIndex - 1))}
        disabled={activeIndex === 0}
        aria-label="Previous book"
        className="hidden md:flex absolute left-6 lg:left-12 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-ink-800/80 hover:bg-ink-700 border border-ink-700 backdrop-blur items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={scrollRef}
        tabIndex={0}
        className="w-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory no-scrollbar focus:outline-none"
        style={{ perspective: "1400px" }}
      >
        <div
          className="flex items-center gap-6 md:gap-10 py-16"
          style={{
            paddingLeft: "max(2rem, calc(50% - 11rem))",
            paddingRight: "max(2rem, calc(50% - 11rem))",
          }}
        >
          {books.map((book, i) => (
            <div
              key={book.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="snap-center shrink-0 transition-[transform,opacity] duration-300 ease-out will-change-transform"
              style={{ transformStyle: "preserve-3d" }}
            >
              <Link
                href={`/book/${book.id}`}
                className="block group outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl"
              >
                <div
                  className="relative w-56 md:w-72 lg:w-80 aspect-[2/3] rounded-xl overflow-hidden"
                  style={{
                    boxShadow: `0 25px 70px -10px ${book.persona.accentColor}55, 0 10px 30px rgba(0,0,0,0.5)`,
                  }}
                >
                  <Image
                    src={book.coverUrl}
                    alt={`${book.title} cover`}
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 60vw, 320px"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition"
                    style={{
                      background: `linear-gradient(180deg, transparent 40%, ${book.persona.accentColor}22 100%)`,
                    }}
                  />
                </div>
                <div className="mt-5 text-center w-56 md:w-72 lg:w-80">
                  <div className="font-serif-display text-xl md:text-2xl font-bold text-text-primary leading-tight">
                    {book.title}
                  </div>
                  <div className="text-sm text-text-secondary mt-1">
                    {book.author}
                  </div>
                  <div className="text-[11px] uppercase tracking-[0.2em] text-text-muted mt-2">
                    voice of {book.persona.speakerName}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() =>
          scrollToIndex(Math.min(books.length - 1, activeIndex + 1))
        }
        disabled={activeIndex === books.length - 1}
        aria-label="Next book"
        className="hidden md:flex absolute right-6 lg:right-12 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-ink-800/80 hover:bg-ink-700 border border-ink-700 backdrop-blur items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="flex items-center justify-center gap-2 mt-2">
        {books.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to book ${i + 1}`}
            className={clsx(
              "h-1.5 rounded-full transition-all",
              i === activeIndex
                ? "w-8 bg-accent"
                : "w-2 bg-ink-600 hover:bg-ink-500"
            )}
          />
        ))}
      </div>
    </div>
  );
}
