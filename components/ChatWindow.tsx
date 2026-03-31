"use client";

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import type { ChatMessage } from "@/lib/types";
import { Loader2 } from "lucide-react";

interface ChatWindowProps {
  messages: ChatMessage[];
  accentColor: string;
  bookId: string;
  onPlayAudio?: (url: string, text: string) => void;
  pending?: boolean;
  emptyState?: React.ReactNode;
}

export default function ChatWindow({
  messages,
  accentColor,
  bookId,
  onPlayAudio,
  pending,
  emptyState,
}: ChatWindowProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, pending]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {messages.length === 0 && emptyState}
        {messages.map((m) => (
          <MessageBubble
            key={m.id}
            message={m}
            accentColor={accentColor}
            bookId={bookId}
            onPlayAudio={onPlayAudio}
          />
        ))}
        {pending && (
          <div className="flex items-center gap-2 text-sm text-text-muted pl-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Thinking...
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
