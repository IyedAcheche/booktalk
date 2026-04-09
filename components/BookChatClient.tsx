"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Book, ChatMessage, RetrievedChunk } from "@/lib/types";
import ChatHeader from "./ChatHeader";
import ChatWindow from "./ChatWindow";
import ChatInput from "./ChatInput";
import VoiceOverlay from "./VoiceOverlay";
import { Mic } from "lucide-react";
import { useAudioAmplitude } from "@/lib/useAudioAmplitude";
import type { OrbState } from "./VoiceOrb";

interface BookChatClientProps {
  book: Book;
  isAuthed: boolean;
  initialFavorite: boolean;
  initialConversationId: string | null;
  initialMessages: ChatMessage[];
}

function cryptoId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function BookChatClient({
  book,
  isAuthed,
  initialFavorite,
  initialConversationId,
  initialMessages,
}: BookChatClientProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversationId
  );
  const [pending, setPending] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [audioEl, setAudioEl] = useState<HTMLAudioElement | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const ttsBlobUrlRef = useRef<string | null>(null);

  // One audio element shared by both the auto-play pipeline and the overlay;
  // the amplitude hook owns its analyser so we never double-route it.
  useEffect(() => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "auto";
      const onPlay = () => {
        setSpeaking(true);
        setSynthesizing(false);
      };
      el.addEventListener("play", onPlay);
      el.addEventListener("playing", onPlay);
      el.addEventListener("pause", () => setSpeaking(false));
      el.addEventListener("ended", () => setSpeaking(false));
      audioRef.current = el;
      setAudioEl(el);
    }
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const speakingAmp = useAudioAmplitude(audioEl);

  /**
   * Hard-stop any voice coming out of / on its way to the assistant.
   * Called when the user presses the orb to speak again mid-response.
   */
  const interruptTts = useCallback(() => {
    if (ttsAbortRef.current) {
      try {
        ttsAbortRef.current.abort();
      } catch {}
      ttsAbortRef.current = null;
    }
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
      } catch {}
      // Detach the current source so nothing can resume.
      el.removeAttribute("src");
      el.load();
    }
    if (ttsBlobUrlRef.current) {
      URL.revokeObjectURL(ttsBlobUrlRef.current);
      ttsBlobUrlRef.current = null;
    }
    setSynthesizing(false);
    setSpeaking(false);
  }, []);

  const playTtsFromText = useCallback(
    async (text: string) => {
      if (!audioRef.current) return;
      // Any previous playback/fetch is superseded.
      interruptTts();
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setSynthesizing(true);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, bookId: book.id }),
          signal: controller.signal,
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody?.detail ?? errBody?.error ?? "tts failed");
        }
        const blob = await res.blob();
        // If we were interrupted while downloading, bail before touching audio.
        if (controller.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        ttsBlobUrlRef.current = url;
        audioRef.current.src = url;
        await audioRef.current.play();
        // `synthesizing` will be cleared by the play/playing listener above.
      } catch (err) {
        if (
          err instanceof DOMException &&
          (err.name === "AbortError" || err.name === "NotAllowedError")
        ) {
          // Expected: user interrupted, or play() was aborted by a new src.
          return;
        }
        console.error("[tts] playback failed:", err);
        setSynthesizing(false);
      } finally {
        if (ttsAbortRef.current === controller) {
          ttsAbortRef.current = null;
        }
      }
    },
    [book.id, interruptTts]
  );

  const handleSend = useCallback(
    async (text: string, opts?: { forceVoice?: boolean }) => {
      const userMsg: ChatMessage = {
        id: cryptoId(),
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };
      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setPending(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId: book.id,
            conversationId,
            messages: nextMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.error ?? "chat failed");
        }
        const data = (await res.json()) as {
          content: string;
          sources: RetrievedChunk[];
          conversationId: string | null;
          messageId: string | null;
        };

        if (data.conversationId && data.conversationId !== conversationId) {
          setConversationId(data.conversationId);
        }

        const assistantMsg: ChatMessage = {
          id: data.messageId ?? cryptoId(),
          role: "assistant",
          content: data.content,
          sources: data.sources,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);

        if (autoPlay || opts?.forceVoice) {
          playTtsFromText(data.content);
        }
      } catch (err) {
        console.error(err);
        const failMsg: ChatMessage = {
          id: cryptoId(),
          role: "assistant",
          content:
            "Something went wrong reaching the page. Try again in a moment.",
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, failMsg]);
      } finally {
        setPending(false);
      }
    },
    [messages, book.id, conversationId, autoPlay, playTtsFromText]
  );

  // From the voice overlay: STT hands us a finalized transcript. We always
  // want TTS back regardless of the global auto-play toggle.
  const handleVoiceTurn = useCallback(
    (text: string) => {
      handleSend(text, { forceVoice: true });
    },
    [handleSend]
  );

  async function handleNewConversation() {
    audioRef.current?.pause();
    setMessages([]);
    if (!isAuthed) {
      setConversationId(null);
      return;
    }
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book.id }),
      });
      if (!res.ok) throw new Error("create conversation failed");
      const { conversation } = await res.json();
      setConversationId(conversation?.id ?? null);
    } catch (err) {
      console.error(err);
      setConversationId(null);
    }
  }

  function handlePlayAudio(url: string) {
    if (!audioRef.current) return;
    audioRef.current.src = url;
    audioRef.current.play().catch((e) => console.error(e));
  }

  // Orb state shared across the header mini-orb and the overlay's big orb.
  // (While the overlay is open it drives its own state locally, because
  // it also needs a `listening` state the parent can't observe directly.)
  let orbState: OrbState = "idle";
  if (pending || synthesizing) orbState = "processing";
  else if (speaking) orbState = "speaking";

  return (
    <div className="min-h-screen flex flex-col">
      <ChatHeader
        book={book}
        isAuthed={isAuthed}
        initialFavorite={initialFavorite}
        autoPlay={autoPlay}
        onToggleAutoPlay={setAutoPlay}
        onNewConversation={handleNewConversation}
        onOpenVoice={() => setVoiceOpen(true)}
        orbState={orbState}
        orbAmplitude={speakingAmp}
      />
      <ChatWindow
        messages={messages}
        accentColor={book.persona.accentColor}
        bookId={book.id}
        onPlayAudio={handlePlayAudio}
        pending={pending}
        emptyState={
          <div className="text-center text-text-secondary mt-16">
            <p className="text-lg text-balance">{book.tagline}</p>
            <p className="text-sm mt-2 text-text-muted">
              Ask {book.persona.speakerName} anything about the book.
            </p>
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-accent hover:text-accent-hover transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-full px-3 py-1.5"
            >
              <Mic className="w-3.5 h-3.5" aria-hidden />
              Or tap the orb to talk
            </button>
          </div>
        }
      />
      <ChatInput onSend={(t) => handleSend(t)} disabled={pending} />

      <VoiceOverlay
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        book={book}
        messages={messages}
        processing={pending || synthesizing}
        assistantSpeaking={speaking}
        speakingAmplitude={speakingAmp}
        onUserTranscript={handleVoiceTurn}
        canInterrupt={synthesizing || speaking}
        onInterrupt={interruptTts}
      />
    </div>
  );
}
