import clsx from "clsx";

interface LogoProps {
  size?: number;
  withWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
  // "tile" = rounded badge with accent background (default).
  // "line" = monochrome line mark, inherits currentColor.
  variant?: "tile" | "line";
}

/**
 * Booktalk logo.
 * Visual concept: an open book whose right page curls into a speech-bubble
 * tail. Two rows of "text dashes" cross the pages, reading both as lines on
 * a page and as a quiet waveform. Book + voice in a single mark.
 */
export default function Logo({
  size = 32,
  withWordmark = false,
  className,
  wordmarkClassName,
  variant = "tile",
}: LogoProps) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      {variant === "tile" ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Booktalk"
          role="img"
        >
          <rect width="48" height="48" rx="12" fill="#e0b344" />
          {/* book pages, carved out of the tile */}
          <g fill="#0b0b0e">
            <path d="M10 14 Q17 12 23 15 L23 34 Q17 32 10 34 Z" />
            <path d="M25 15 Q32 12 38 14 L38 30 L42 36 L34 32 L34 34 Q32 33 25 34 Z" />
          </g>
          {/* text dashes as accent strokes */}
          <g stroke="#e0b344" strokeWidth="1.6" strokeLinecap="round">
            <line x1="13" y1="21" x2="20" y2="21" />
            <line x1="13" y1="26" x2="21" y2="26" />
            <line x1="28" y1="21" x2="35" y2="21" />
            <line x1="28" y1="26" x2="34" y2="26" />
          </g>
        </svg>
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Booktalk"
          role="img"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 14 Q17 12 23 15 L23 34 Q17 32 10 34 Z" />
          <path d="M25 15 Q32 12 38 14 L38 30 L42 36 L34 32 L34 34 Q32 33 25 34 Z" />
          <line x1="13" y1="21" x2="20" y2="21" />
          <line x1="28" y1="21" x2="34" y2="21" />
          <line x1="13" y1="26" x2="20" y2="26" />
          <line x1="28" y1="26" x2="33" y2="26" />
        </svg>
      )}
      {withWordmark && (
        <span
          className={clsx(
            "font-bold text-lg tracking-tight leading-none",
            wordmarkClassName
          )}
        >
          book<span className="text-accent">talk</span>
        </span>
      )}
    </span>
  );
}
