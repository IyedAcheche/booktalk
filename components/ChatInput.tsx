"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import clsx from "clsx";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="sticky bottom-0 bg-gradient-to-t from-ink-950 via-ink-950/95 to-transparent pt-6 pb-6">
      <div className="max-w-3xl mx-auto px-4">
        <div
          className={clsx(
            "flex items-end gap-2 bg-ink-800 border border-ink-700 rounded-2xl p-2 transition-colors",
            "focus-within:border-accent"
          )}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask the book anything…"
            disabled={disabled}
            className="flex-1 bg-transparent outline-none resize-none text-text-primary placeholder-text-muted text-sm px-2 py-2 leading-relaxed max-h-52"
            aria-label="Message"
          />
          <button
            type="button"
            onClick={submit}
            disabled={disabled || !value.trim()}
            aria-label="Send"
            className="shrink-0 w-10 h-10 rounded-full bg-accent hover:bg-accent-hover text-ink-950 flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
          >
            <Send className="w-4 h-4" aria-hidden />
          </button>
        </div>
        <p className="text-[11px] text-text-muted text-center mt-2">
          Enter to send · Shift+Enter for a new line · tap the orb to talk
        </p>
      </div>
    </div>
  );
}
