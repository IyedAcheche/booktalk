"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Heart, Plus, Volume2, VolumeX, Mic } from "lucide-react";
import { useState, useTransition } from "react";
import clsx from "clsx";
import type { Book } from "@/lib/types";
import VoiceOrb, { type OrbState } from "./VoiceOrb";

interface ChatHeaderProps {
  book: Book;
  isAuthed: boolean;
  initialFavorite: boolean;
  autoPlay: boolean;
  onToggleAutoPlay: (v: boolean) => void;
  onNewConversation: () => void;
  onOpenVoice: () => void;
  orbState: OrbState;
  orbAmplitude: number;
}

export default function ChatHeader({
  book,
  isAuthed,
  initialFavorite,
  autoPlay,
  onToggleAutoPlay,
  onNewConversation,
  onOpenVoice,
  orbState,
  orbAmplitude,
}: ChatHeaderProps) {
  const [fav, setFav] = useState(initialFavorite);
  const [pending, startTransition] = useTransition();

  function toggleFavorite() {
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
    <div
      className="relative border-b border-ink-800"
      style={{
        background: `linear-gradient(180deg, ${book.persona.accentColor}33 0%, ${book.persona.accentColor}10 55%, transparent 100%)`,
      }}
    >
      <div className="max-w-4xl mx-auto px-4 pt-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden />
          Library
        </Link>
      </div>
      <div className="max-w-4xl mx-auto px-4 pt-4 pb-6 flex items-center gap-5">
        <div className="relative w-24 h-36 shrink-0 rounded-md overflow-hidden shadow-card">
          <Image
            src={book.coverUrl}
            alt={`${book.title} cover`}
            fill
            unoptimized
            sizes="96px"
            className="object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-text-secondary">
            Chat with the book
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-balance leading-tight">
            {book.title}
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {book.author} · voice of{" "}
            <span className="text-text-primary">
              {book.persona.speakerName}
            </span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              onClick={toggleFavorite}
              disabled={pending}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors border focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                fav
                  ? "bg-accent text-ink-950 border-accent"
                  : "border-ink-600 text-text-secondary hover:text-text-primary hover:border-ink-500"
              )}
            >
              <Heart
                className="w-3.5 h-3.5"
                fill={fav ? "currentColor" : "none"}
                aria-hidden
              />
              {fav ? "Favorited" : "Favorite"}
            </button>
            <button
              onClick={onNewConversation}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs border border-ink-600 text-text-secondary hover:text-text-primary hover:border-ink-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden />
              New conversation
            </button>
            <button
              onClick={() => onToggleAutoPlay(!autoPlay)}
              className={clsx(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                autoPlay
                  ? "border-accent text-accent"
                  : "border-ink-600 text-text-secondary hover:text-text-primary hover:border-ink-500"
              )}
            >
              {autoPlay ? (
                <Volume2 className="w-3.5 h-3.5" aria-hidden />
              ) : (
                <VolumeX className="w-3.5 h-3.5" aria-hidden />
              )}
              Auto voice {autoPlay ? "on" : "off"}
            </button>
          </div>
        </div>

        {/* Clickable mini orb — opens voice overlay */}
        <button
          type="button"
          onClick={onOpenVoice}
          aria-label={`Open voice conversation with ${book.persona.speakerName}`}
          className="hidden md:flex flex-col items-center gap-1.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 rounded-2xl p-2 -m-2 transition-transform hover:scale-[1.03]"
        >
          <VoiceOrb
            book={book}
            state={orbState}
            amplitude={orbAmplitude}
            size={96}
          />
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-text-muted group-hover:text-accent transition-colors">
            <Mic className="w-3 h-3" aria-hidden />
            Talk
          </span>
        </button>
      </div>
    </div>
  );
}
