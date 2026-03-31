"use client";

import { useState } from "react";
import clsx from "clsx";
import { Volume2, Loader2 } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import SourceList from "./SourceList";

interface MessageBubbleProps {
  message: ChatMessage;
  accentColor: string;
  bookId: string;
  onPlayAudio?: (url: string, text: string) => void;
  autoPlayed?: boolean;
}

export default function MessageBubble({
  message,
  accentColor,
  bookId,
  onPlayAudio,
}: MessageBubbleProps) {
  const [playing, setPlaying] = useState(false);
  const isUser = message.role === "user";

  async function playAudio() {
    if (playing) return;
    setPlaying(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.content, bookId }),
      });
      if (!res.ok) throw new Error("tts failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      onPlayAudio?.(url, message.content);
    } catch (err) {
      console.error(err);
    } finally {
      setPlaying(false);
    }
  }

  return (
    <div
      className={clsx(
        "flex w-full",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={clsx(
          "max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "bg-ink-700 text-text-primary"
            : "bg-ink-800 text-text-primary border border-ink-700"
        )}
        style={
          !isUser
            ? { boxShadow: `0 0 0 1px ${accentColor}33 inset` }
            : undefined
        }
      >
        <div className="whitespace-pre-wrap">{message.content}</div>
        {!isUser && (
          <div className="mt-2 flex items-center gap-2">
            <button
              onClick={playAudio}
              disabled={playing}
              className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-accent transition disabled:opacity-60"
            >
              {playing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
              Listen
            </button>
          </div>
        )}
        {!isUser && message.sources && message.sources.length > 0 && (
          <SourceList sources={message.sources} />
        )}
      </div>
    </div>
  );
}
