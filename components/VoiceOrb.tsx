"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import type { Book } from "@/lib/types";

export type OrbState = "idle" | "listening" | "processing" | "speaking";

interface VoiceOrbProps {
  book: Book;
  state: OrbState;
  amplitude: number; // 0..1
  size: number; // px
  className?: string;
}

/**
 * VoiceOrb — a reactive blob whose shape and glow track a voice conversation.
 *
 * - idle:       gentle breathing, muted glow
 * - listening:  steady round shape, bright illuminating halo + concentric rings
 * - processing: rotating ring sweep around the orb
 * - speaking:   shape morphs based on audio amplitude + inner scale pulse
 *
 * The book cover sits inside the blob as the "face" of the speaker, tinted
 * by the book's persona accent color.
 */
export default function VoiceOrb({
  book,
  state,
  amplitude,
  size,
  className,
}: VoiceOrbProps) {
  const [shape, setShape] = useState<string>(
    "50% 50% 50% 50% / 50% 50% 50% 50%"
  );
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  // Drive border-radius on a RAF loop so the blob feels alive.
  useEffect(() => {
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phaseRef.current += dt;
      const p = phaseRef.current;

      // Per-state morph intensity + speed
      let morph: number;
      let speed: number;
      switch (state) {
        case "listening":
          morph = 0.05;
          speed = 1.1;
          break;
        case "processing":
          morph = 0.09;
          speed = 1.8;
          break;
        case "speaking":
          morph = 0.06 + Math.min(0.26, amplitude * 0.32);
          speed = 1.4 + amplitude * 1.8;
          break;
        default:
          morph = 0.025;
          speed = 0.55;
      }

      const v = (idx: number, axis: 0 | 1) => {
        const phaseOff = idx * 0.8 + axis * 1.35;
        const val = 50 + morph * 100 * Math.sin(p * speed + phaseOff);
        return `${val.toFixed(2)}%`;
      };

      setShape(
        `${v(0, 0)} ${v(1, 0)} ${v(2, 0)} ${v(3, 0)} / ${v(0, 1)} ${v(1, 1)} ${v(2, 1)} ${v(3, 1)}`
      );

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state, amplitude]);

  const accent = book.persona.accentColor;

  // Glow strength per state
  const glowAlpha =
    state === "listening"
      ? 0.75 + amplitude * 0.2
      : state === "speaking"
        ? 0.55 + amplitude * 0.4
        : state === "processing"
          ? 0.5
          : 0.3;

  const scale =
    state === "speaking"
      ? 1 + amplitude * 0.06
      : state === "listening"
        ? 1 + amplitude * 0.04
        : 1;

  return (
    <div
      className={clsx("relative select-none", className)}
      style={{ width: size, height: size }}
    >
      {/* Soft glow halo — brightens while listening / speaking */}
      <div
        aria-hidden
        className="absolute inset-[-10%] rounded-full blur-2xl transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle, ${accent} 0%, transparent 62%)`,
          opacity: glowAlpha,
        }}
      />

      {/* Concentric listening rings */}
      {state === "listening" && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 animate-orb-ring"
            style={{ borderColor: accent }}
          />
          <span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 animate-orb-ring-late"
            style={{ borderColor: accent }}
          />
        </>
      )}

      {/* Processing sweep — conic gradient orbiting the rim */}
      {state === "processing" && (
        <span
          aria-hidden
          className="absolute inset-[-2%] rounded-full animate-orb-spin"
          style={{
            background: `conic-gradient(from 0deg, transparent 0deg, ${accent} 140deg, transparent 360deg)`,
            mask: "radial-gradient(circle, transparent 58%, black 62%)",
            WebkitMask: "radial-gradient(circle, transparent 58%, black 62%)",
          }}
        />
      )}

      {/* Blob body with book cover */}
      <div
        className="absolute inset-[6%] overflow-hidden"
        style={{
          borderRadius: shape,
          transform: `scale(${scale})`,
          transition: "transform 80ms linear, border-radius 80ms linear",
          boxShadow: `0 0 ${36 + amplitude * 60}px ${accent}99, inset 0 0 42px ${accent}33`,
        }}
      >
        <Image
          src={book.coverUrl}
          alt=""
          fill
          unoptimized
          sizes={`${size}px`}
          className="object-cover"
          aria-hidden
        />
        {/* Color + highlight overlay to unify the cover with the persona */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 30% 25%, rgba(255,255,255,0.20) 0%, transparent 42%),
              linear-gradient(140deg, ${accent}4d 0%, transparent 45%, ${accent}66 100%)
            `,
          }}
        />
        {/* Inner ambient ring that pulses with amplitude */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            boxShadow: `inset 0 0 ${20 + amplitude * 60}px ${accent}`,
            opacity: state === "idle" ? 0.4 : 0.7,
          }}
        />
      </div>
    </div>
  );
}
