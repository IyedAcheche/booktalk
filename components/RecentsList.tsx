import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import { relativeTime } from "@/lib/time";
import type { RecentEntry } from "./AppShell";

interface RecentsListProps {
  entries: RecentEntry[];
  title?: string;
  subtitle?: string;
  emptyMessage?: string;
}

/**
 * Server component — dense chronological list of recent book conversations.
 * Each row is a large hit target that resumes the chat.
 */
export default function RecentsList({
  entries,
  title = "Recents",
  subtitle,
  emptyMessage = "No conversations yet. Pick a book to start one.",
}: RecentsListProps) {
  return (
    <main className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 md:px-10 py-10 md:py-14">
        <header className="mb-10">
          <h1 className="font-serif-display text-3xl md:text-5xl text-text-primary leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-text-secondary mt-3 max-w-xl text-sm md:text-base">
              {subtitle}
            </p>
          )}
        </header>

        {entries.length === 0 ? (
          <div className="py-16 flex flex-col items-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-ink-900 border border-ink-800 flex items-center justify-center text-text-muted">
              <Clock className="w-5 h-5" aria-hidden />
            </div>
            <p className="text-text-secondary max-w-sm">{emptyMessage}</p>
            <Link
              href="/"
              className="mt-2 inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-ink-950 font-semibold px-4 py-2 rounded-full text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
            >
              Browse the library
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-ink-800/80 rounded-xl border border-ink-800/80 bg-ink-900/60 overflow-hidden">
            {entries.map((entry) => (
              <li key={entry.conversationId}>
                <Link
                  href={`/book/${entry.book.id}`}
                  className="group flex items-center gap-4 px-4 md:px-5 py-3 md:py-4 hover:bg-ink-800/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-inset"
                >
                  <div
                    className="relative w-11 h-16 md:w-12 md:h-[72px] flex-shrink-0 rounded-md overflow-hidden"
                    style={{
                      boxShadow: `0 8px 24px -10px ${entry.book.persona.accentColor}66`,
                    }}
                    aria-hidden
                  >
                    <Image
                      src={entry.book.coverUrl}
                      alt=""
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-text-primary font-semibold text-[15px] truncate">
                      {entry.book.title}
                    </p>
                    <p className="text-text-muted text-xs truncate mt-0.5">
                      {entry.book.author}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-text-muted mt-1.5 truncate">
                      voice of {entry.book.persona.speakerName}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span
                      className="text-[11px] text-text-muted tabular-nums"
                      title={new Date(entry.updatedAt).toLocaleString()}
                    >
                      {relativeTime(entry.updatedAt)}
                    </span>
                    <span className="text-[11px] font-medium text-accent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                      Resume →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
