"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import VoiceOrb, { type OrbState } from "./VoiceOrb";
import type { Book, ChatMessage } from "@/lib/types";

interface VoiceOverlayProps {
  open: boolean;
  onClose: () => void;
  book: Book;
  messages: ChatMessage[];
  /** True while the chat API is generating a reply. */
  processing: boolean;
  /** True while the assistant's TTS audio is playing. */
  assistantSpeaking: boolean;
  /** Amplitude of the TTS audio (0..1) for the speaking morph. */
  speakingAmplitude: number;
  /** Called with the transcribed user speech once a turn completes. */
  onUserTranscript: (text: string) => void;
  /**
   * True when the current `processing`/`assistantSpeaking` state is one the
   * user is allowed to barge-in on (TTS fetching or playing back).
   * False during chat generation or STT transcription.
   */
  canInterrupt?: boolean;
  /** Stop any in-flight / playing TTS so the user can speak over it. */
  onInterrupt?: () => void;
}

/**
 * Full-screen voice conversation surface.
 * - Orb expands to fill the canvas, backdrop blurred.
 * - Press and hold the orb (or Space) to record; release to send.
 * - The latest user/assistant turn is mirrored as captions.
 * - The full transcript still lives in the regular chat view underneath.
 */
export default function VoiceOverlay({
  open,
  onClose,
  book,
  messages,
  processing,
  assistantSpeaking,
  speakingAmplitude,
  onUserTranscript,
  canInterrupt = false,
  onInterrupt,
}: VoiceOverlayProps) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [listeningAmp, setListeningAmp] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Microphone pipeline
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelRef = useRef<boolean>(false);

  // Listening analyser (live mic amplitude while recording)
  const listenCtxRef = useRef<AudioContext | null>(null);
  const listenAnalyserRef = useRef<AnalyserNode | null>(null);
  const listenSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const listenRafRef = useRef<number | null>(null);

  /* ---------- Derived state ---------- */

  let orbState: OrbState = "idle";
  if (recording) orbState = "listening";
  else if (transcribing || processing) orbState = "processing";
  else if (assistantSpeaking) orbState = "speaking";

  const amp =
    orbState === "listening"
      ? listeningAmp
      : orbState === "speaking"
        ? speakingAmplitude
        : 0;

  let instruction: string;
  if (recording) instruction = "Release to send";
  else if (transcribing) instruction = "Transcribing…";
  else if (assistantSpeaking) instruction = `${book.persona.speakerName} is speaking — hold to interrupt`;
  else if (processing && canInterrupt) instruction = `Preparing voice — hold to interrupt`;
  else if (processing) instruction = `${book.persona.speakerName} is thinking…`;
  else instruction = "Press and hold to speak";

  /* ---------- Lifecycle ---------- */

  // Close on Esc; Space as push-to-talk while open
  useEffect(() => {
    if (!open) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // Space-hold to record. Ignore if a form field is focused.
      const t = e.target as HTMLElement | null;
      const typing =
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.isContentEditable);
      if (e.code === "Space" && !typing && !e.repeat) {
        e.preventDefault();
        startRecording();
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.code === "Space") {
        e.preventDefault();
        stopRecording();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    open,
    onClose,
    processing,
    transcribing,
    assistantSpeaking,
    recording,
    canInterrupt,
  ]);

  // Lock body scroll while overlay is up
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  // Tear everything down when overlay closes
  useEffect(() => {
    if (open) return;
    // Drop any mic state
    cleanupMic();
    setRecording(false);
    setTranscribing(false);
    setListeningAmp(0);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function cleanupMic() {
    if (listenRafRef.current) {
      cancelAnimationFrame(listenRafRef.current);
      listenRafRef.current = null;
    }
    try {
      listenSourceRef.current?.disconnect();
    } catch {}
    listenSourceRef.current = null;
    try {
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    } catch {}
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }

  /* ---------- Recording ---------- */

  const startRecording = useCallback(async () => {
    if (recording || transcribing) return;
    // User wants to talk NOW — barge-in by killing any in-flight / playing TTS.
    // We still block if the chat is mid-reply (processing && !canInterrupt)
    // or we're already transcribing a previous clip.
    if (processing && !canInterrupt) return;
    if (assistantSpeaking || canInterrupt) {
      onInterrupt?.();
    }
    setError(null);
    cancelRef.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        // Stop the tracks + analyser
        stream.getTracks().forEach((t) => t.stop());
        if (listenRafRef.current) {
          cancelAnimationFrame(listenRafRef.current);
          listenRafRef.current = null;
        }
        try {
          listenSourceRef.current?.disconnect();
        } catch {}
        listenSourceRef.current = null;
        setListeningAmp(0);

        if (cancelRef.current) {
          chunksRef.current = [];
          return;
        }

        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        chunksRef.current = [];
        if (blob.size < 800) {
          // ~<0.2s of silence — ignore accidental taps
          setError("Hold the orb a moment longer.");
          return;
        }

        setTranscribing(true);
        try {
          const form = new FormData();
          form.append("audio", blob, "clip.webm");
          const res = await fetch("/api/stt", { method: "POST", body: form });
          if (!res.ok) throw new Error("stt failed");
          const { text } = (await res.json()) as { text?: string };
          const clean = (text ?? "").trim();
          if (clean) {
            onUserTranscript(clean);
          } else {
            setError("Didn't catch that. Try again.");
          }
        } catch (err) {
          console.error(err);
          setError("Transcription failed. Try again.");
        } finally {
          setTranscribing(false);
        }
      };

      // Analyser for live listening amplitude
      if (!listenCtxRef.current) {
        const Ctx =
          window.AudioContext ||
          (
            window as unknown as {
              webkitAudioContext: typeof AudioContext;
            }
          ).webkitAudioContext;
        listenCtxRef.current = new Ctx();
      }
      if (listenCtxRef.current.state === "suspended") {
        await listenCtxRef.current.resume();
      }
      if (!listenAnalyserRef.current) {
        listenAnalyserRef.current = listenCtxRef.current.createAnalyser();
        listenAnalyserRef.current.fftSize = 256;
      }
      const src = listenCtxRef.current.createMediaStreamSource(stream);
      src.connect(listenAnalyserRef.current);
      listenSourceRef.current = src;

      const data = new Uint8Array(listenAnalyserRef.current.frequencyBinCount);
      const tick = () => {
        listenAnalyserRef.current!.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        setListeningAmp(Math.min(1, rms * 3));
        listenRafRef.current = requestAnimationFrame(tick);
      };
      listenRafRef.current = requestAnimationFrame(tick);

      mr.start();
      recorderRef.current = mr;
      setRecording(true);
    } catch (err) {
      console.error("mic unavailable", err);
      setError("Microphone access denied.");
    }
  }, [
    recording,
    processing,
    transcribing,
    assistantSpeaking,
    canInterrupt,
    onInterrupt,
    onUserTranscript,
  ]);

  const stopRecording = useCallback(() => {
    if (!recording) return;
    setRecording(false);
    try {
      recorderRef.current?.stop();
    } catch {}
  }, [recording]);

  const cancelRecording = useCallback(() => {
    if (!recording) return;
    cancelRef.current = true;
    setRecording(false);
    try {
      recorderRef.current?.stop();
    } catch {}
  }, [recording]);

  /* ---------- Captions ---------- */

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  const canPress =
    open &&
    !transcribing &&
    // Chat-is-thinking is the only parent-busy state we lock out. If TTS is
    // synthesizing OR playing (canInterrupt), pressing barges in.
    (canInterrupt || !processing);

  return (
    <div
      role="dialog"
      aria-modal={open}
      aria-label={`Voice conversation with ${book.title}`}
      className={clsx(
        "fixed inset-0 z-50 transition-opacity duration-300",
        open ? "opacity-100" : "opacity-0 pointer-events-none"
      )}
    >
      {/* Two-layer backdrop: blur + soft accent wash */}
      <div
        aria-hidden
        className="absolute inset-0 backdrop-blur-xl bg-ink-950/75"
      />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse at center, ${book.persona.accentColor}22 0%, transparent 55%)`,
        }}
      />

      <div className="relative h-full flex flex-col items-stretch justify-between px-5 py-6 md:px-10 md:py-10">
        {/* Top row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-text-muted">
              Voice conversation
            </p>
            <p className="text-sm md:text-base text-text-primary font-semibold truncate mt-1">
              {book.title}{" "}
              <span className="text-text-muted font-normal">
                · voice of {book.persona.speakerName}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice conversation"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-ink-800/70 hover:bg-ink-800 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 flex-shrink-0"
          >
            <X className="w-5 h-5" aria-hidden />
          </button>
        </div>

        {/* Orb + status */}
        <div className="flex-1 flex flex-col items-center justify-center gap-8 md:gap-10">
          <button
            type="button"
            disabled={!canPress}
            aria-label={recording ? "Release to send" : "Press and hold to speak"}
            aria-pressed={recording}
            onPointerDown={(e) => {
              if (!canPress) return;
              e.preventDefault();
              (e.currentTarget as HTMLButtonElement).setPointerCapture(
                e.pointerId
              );
              startRecording();
            }}
            onPointerUp={stopRecording}
            onPointerCancel={cancelRecording}
            onPointerLeave={(e) => {
              if (e.buttons === 0) return;
              cancelRecording();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={clsx(
              "rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/40",
              recording && "scale-[1.02]",
              !canPress && "cursor-not-allowed opacity-95"
            )}
            style={{ touchAction: "none" }}
          >
            <OrbSizer>
              {(size) => (
                <VoiceOrb
                  book={book}
                  state={orbState}
                  amplitude={amp}
                  size={size}
                />
              )}
            </OrbSizer>
          </button>

          <div className="text-center min-h-[2.5rem]">
            <p
              className={clsx(
                "text-xs md:text-sm uppercase tracking-[0.22em] transition-colors",
                recording
                  ? "text-accent"
                  : assistantSpeaking
                    ? "text-accent/80"
                    : "text-text-muted"
              )}
            >
              {instruction}
            </p>
            <p className="text-[11px] text-text-muted mt-2">
              Hold the orb, or hold{" "}
              <kbd className="px-1.5 py-0.5 rounded border border-ink-700 bg-ink-900 text-text-secondary text-[10px]">
                Space
              </kbd>
            </p>
            {error && (
              <p className="text-[12px] text-red-400 mt-2" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Caption dock — latest turn */}
        <div className="w-full max-w-2xl mx-auto space-y-2 max-h-[28vh] overflow-y-auto no-scrollbar pb-1">
          {lastUser && <Caption side="right" text={lastUser.content} />}
          {lastAssistant && (
            <Caption
              side="left"
              text={lastAssistant.content}
              accent={book.persona.accentColor}
              live={assistantSpeaking}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------- helpers -------------------------- */

/** Responsive size: scales the orb between 220 and 380 px based on viewport. */
function OrbSizer({
  children,
}: {
  children: (size: number) => React.ReactNode;
}) {
  const [size, setSize] = useState<number>(280);
  useEffect(() => {
    function measure() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bound = Math.min(vw * 0.7, vh * 0.52, 380);
      setSize(Math.max(220, Math.round(bound)));
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return <>{children(size)}</>;
}

function Caption({
  side,
  text,
  accent,
  live,
}: {
  side: "left" | "right";
  text: string;
  accent?: string;
  live?: boolean;
}) {
  return (
    <div
      className={clsx(
        "flex",
        side === "right" ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={clsx(
          "max-w-[88%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed backdrop-blur-sm",
          side === "right"
            ? "bg-ink-800/80 text-text-primary"
            : "bg-ink-900/70 text-text-primary border"
        )}
        style={
          side === "left" && accent
            ? { borderColor: `${accent}55` }
            : undefined
        }
      >
        {side === "left" && live && (
          <span
            aria-hidden
            className="inline-block w-1.5 h-1.5 rounded-full mr-2 align-middle animate-orb-pulse-dot"
            style={{ background: accent ?? "var(--accent)" }}
          />
        )}
        {text}
      </div>
    </div>
  );
}
