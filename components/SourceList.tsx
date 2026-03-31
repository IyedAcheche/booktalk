"use client";

import { useState } from "react";
import { ChevronDown, Quote } from "lucide-react";
import type { RetrievedChunk } from "@/lib/types";

export default function SourceList({ sources }: { sources: RetrievedChunk[] }) {
  const [open, setOpen] = useState(false);
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 text-xs">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 text-text-muted hover:text-text-secondary transition"
      >
        <Quote className="w-3.5 h-3.5" />
        {sources.length} source{sources.length === 1 ? "" : "s"}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          {sources.map((s) => (
            <div
              key={s.index}
              className="rounded-md border border-ink-700 bg-ink-900/50 p-3 text-text-secondary leading-relaxed"
            >
              <div className="text-[10px] uppercase tracking-wider text-text-muted mb-1">
                passage #{s.index} · sim {s.score.toFixed(2)}
              </div>
              <div className="line-clamp-4">{s.text}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
