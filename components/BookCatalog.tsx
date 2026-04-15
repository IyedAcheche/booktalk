"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search as SearchIcon } from "lucide-react";
import type { Book } from "@/lib/types";

interface BookCatalogProps {
  books: Book[];
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
}

/**
 * Catalog view: title + live search input + responsive grid of book covers.
 * Used as the shared content for both `/` (all books) and `/favorites`.
 */
export default function BookCatalog({
  books,
  title,
  subtitle,
  searchPlaceholder = "Search by title, author, or voice…",
  emptyMessage = "Nothing here yet.",
}: BookCatalogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books;
    return books.filter((b) => {
      const haystack = [
        b.title,
        b.author,
        b.tagline,
        b.description,
        b.persona.speakerName,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, books]);

  return (
    <main className="min-h-screen">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-10 md:py-14">
        <header className="mb-8">
          <h1 className="font-serif-display text-3xl md:text-5xl text-text-primary leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-text-secondary mt-3 max-w-xl text-sm md:text-base">
              {subtitle}
            </p>
          )}
        </header>

        <div className="mb-10">
          <label className="flex items-center gap-3 bg-ink-900 border border-ink-700 focus-within:border-accent rounded-full px-4 py-2.5 max-w-xl transition-colors">
            <SearchIcon className="w-4 h-4 text-text-muted flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="bg-transparent flex-1 outline-none text-text-primary text-sm placeholder:text-text-muted"
              aria-label="Search books"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-text-muted hover:text-text-primary text-xs px-2 py-0.5 rounded-full"
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </label>
          {query && (
            <p className="text-text-muted text-xs mt-2 ml-4">
              {filtered.length} of {books.length}{" "}
              {books.length === 1 ? "book" : "books"}
            </p>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-text-secondary text-base">
              {query ? `No books match "${query}".` : emptyMessage}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-5 md:gap-x-6 gap-y-10">
            {filtered.map((b) => (
              <Link
                key={b.id}
                href={`/book/${b.id}`}
                className="group focus:outline-none"
              >
                <div
                  className="relative aspect-[2/3] rounded-md overflow-hidden transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:-translate-y-1"
                  style={{
                    boxShadow: `0 14px 34px -12px ${b.persona.accentColor}66, 0 6px 14px rgba(0,0,0,0.5)`,
                  }}
                >
                  <Image
                    src={b.coverUrl}
                    alt={`${b.title} cover`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 200px"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background: `linear-gradient(180deg, transparent 45%, ${b.persona.accentColor}22 100%)`,
                    }}
                  />
                </div>
                <p className="mt-3 text-text-primary text-sm font-semibold line-clamp-2 leading-snug">
                  {b.title}
                </p>
                <p className="text-text-muted text-xs truncate mt-0.5">
                  {b.author}
                </p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-text-muted mt-1 truncate">
                  voice of {b.persona.speakerName}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
