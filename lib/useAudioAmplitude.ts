"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reads the RMS amplitude of a playing HTMLAudioElement in real time using
 * the Web Audio API. Returns a normalized value in [0, 1].
 *
 * Important: `createMediaElementSource` can only be called once per audio
 * element per AudioContext. This hook owns the routing — do NOT attach
 * another analyser to the same <audio> elsewhere.
 */
export function useAudioAmplitude(audio: HTMLAudioElement | null): number {
  const [amp, setAmp] = useState(0);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!audio) return;
    let cancelled = false;

    async function attach() {
      try {
        if (!ctxRef.current) {
          const Ctx =
            window.AudioContext ||
            (
              window as unknown as {
                webkitAudioContext: typeof AudioContext;
              }
            ).webkitAudioContext;
          ctxRef.current = new Ctx();
        }
        if (ctxRef.current.state === "suspended") {
          await ctxRef.current.resume();
        }
        if (!analyserRef.current) {
          analyserRef.current = ctxRef.current.createAnalyser();
          analyserRef.current.fftSize = 256;
          analyserRef.current.connect(ctxRef.current.destination);
        }
        if (
          !sourceRef.current ||
          sourceRef.current.mediaElement !== audio
        ) {
          try {
            sourceRef.current = ctxRef.current.createMediaElementSource(audio!);
            sourceRef.current.connect(analyserRef.current);
          } catch {
            // already connected once; safe to ignore
          }
        }

        const data = new Uint8Array(analyserRef.current.frequencyBinCount);
        const tick = () => {
          if (cancelled) return;
          analyserRef.current!.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const v = (data[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / data.length);
          setAmp(Math.min(1, rms * 2.6));
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        console.warn("[useAudioAmplitude] unavailable:", err);
      }
    }

    attach();

    return () => {
      cancelled = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [audio]);

  return amp;
}
