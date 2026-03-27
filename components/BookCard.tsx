"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Play } from "lucide-react";
import { useState, useTransition } from "react";
import clsx from "clsx";
import type { Book } from "@/lib/types";

interface BookCardProps {
  book: Book;
  isFavorite: boolean;
  isAuthed: boolean;
}

export default function BookCard({ book, isFavorite, isAuthed }: BookCardProps) {
  const [fav, setFav] = useState(isFavorite);
  const [pending, startTransition] = useTransition();

  async function toggleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthed) {
      window.location.href = "/login";
      return;
    }
    const next = !fav;
    setFav(next);
    startTransition(async () => {
      try {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookId: book.id, favorite: next }),
        });
        if (!res.ok) throw new Error("favorite failed");
      } catch {
        setFav(!next);
      }
    });
  }

  return (
    <Link
      href={`/book/${book.id}`}
      className="group relative block bg-ink-800 hover:bg-ink-700 transition rounded-xl p-4 shadow-card"
    >
      <div
        className="relative aspect-[2/3] rounded-md overflow-hidden mb-4 shadow-card"
        style={{ backgroundColor: `${book.persona.accentColor}22` }}
      >
        <Image
          src={book.coverUrl}
          alt={`${book.title} cover`}
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, 200px"
          className="object-cover"
        />
        <button
          onClick={toggleFavorite}
          aria-label={fav ? "Remove favorite" : "Add favorite"}
          disabled={pending}
          className={clsx(
            "absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition",
            fav
              ? "bg-accent text-black"
              : "bg-black/50 text-white hover:bg-black/70"
          )}
        >
          <Heart
            className="w-4 h-4"
            fill={fav ? "currentColor" : "none"}
            strokeWidth={2}
          />
        </button>
        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition translate-y-1 group-hover:translate-y-0">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shadow-glow">
            <Play className="w-4 h-4 text-black" fill="currentColor" />
          </div>
        </div>
      </div>
      <h3 className="font-semibold text-text-primary leading-tight line-clamp-1">
        {book.title}
      </h3>
      <p className="text-sm text-text-secondary mt-0.5 line-clamp-1">
        {book.author}
      </p>
    </Link>
  );
}
