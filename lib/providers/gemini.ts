import { GoogleGenAI } from "@google/genai";
import { stripForTts } from "../stripForTts";
import { getBookById } from "../books";
import type { ChatArgs, LlmProvider, SttArgs, TtsArgs, TtsResult } from "./types";

const CHAT_MODEL = "gemini-2.5-flash";
const TTS_MODEL = "gemini-2.5-flash-preview-tts";
const STT_MODEL = "gemini-2.5-flash";

// Map our existing OpenAI voice ids to Gemini's prebuilt voice catalog.
// These are chosen to preserve roughly the same "vibe" per book persona.
const OPENAI_TO_GEMINI_VOICE: Record<string, string> = {
  shimmer: "Kore",       // warm, bright female
  onyx: "Charon",        // deep, informative male
  nova: "Autonoe",       // bright female
  echo: "Puck",          // upbeat male
  fable: "Laomedeia",    // expressive, storyteller
  alloy: "Fenrir",       // neutral, a touch of edge
};
const DEFAULT_GEMINI_VOICE = "Kore";

function client(): GoogleGenAI {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

/** Wrap raw PCM16 mono audio in a minimal WAV RIFF header so browsers can play it. */
function pcmToWav(
  pcm: Buffer,
  sampleRate = 24000,
  channels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const dataSize = pcm.length;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM sub-chunk size
  header.writeUInt16LE(1, 20); // PCM format tag
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcm]);
}

/**
 * Parse the sample rate out of an audio mime-type like
 *   "audio/L16;codec=pcm;rate=24000"
 * Falls back to 24 kHz (the Gemini TTS default).
 */
function sampleRateFromMime(mime: string | undefined): number {
  if (!mime) return 24000;
  const m = /rate=(\d+)/i.exec(mime);
  if (!m) return 24000;
  const n = parseInt(m[1], 10);
  return Number.isFinite(n) && n > 0 ? n : 24000;
}

function voiceForBookGemini(bookId?: string): string {
  if (!bookId) return DEFAULT_GEMINI_VOICE;
  const openaiVoice = getBookById(bookId)?.persona.voice;
  if (!openaiVoice) return DEFAULT_GEMINI_VOICE;
  return OPENAI_TO_GEMINI_VOICE[openaiVoice] ?? DEFAULT_GEMINI_VOICE;
}

export const geminiProvider: LlmProvider = {
  id: "gemini",
  // Stored embeddings are OpenAI 1536-dim — semantically incompatible with
  // Gemini query embeddings, so we disable retrieval in this mode. The LLM
  // already knows these Gutenberg classics well enough for a demo.
  supportsRetrieval: false,

  async chat({ systemPrompt, contextBlock, history, temperature = 0.7, maxTokens = 600 }: ChatArgs) {
    // Gemini distinguishes: systemInstruction (config) + contents (user/model turns).
    // Roles: "user" | "model" (no "assistant", no "system" inside contents).
    const combinedSystem = contextBlock
      ? `${systemPrompt}\n\n${contextBlock}`
      : systemPrompt;

    const contents = history.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const response = await client().models.generateContent({
      model: CHAT_MODEL,
      contents,
      config: {
        systemInstruction: combinedSystem,
        temperature,
        maxOutputTokens: maxTokens,
        // Disable "thinking" so all tokens go to the visible reply. Book
        // conversation doesn't need reasoning mode, and thinking silently
        // consumes maxOutputTokens which can truncate responses.
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
    return (response.text ?? "").trim();
  },

  async tts({ text, bookId }: TtsArgs): Promise<TtsResult> {
    const cleaned = stripForTts(text).slice(0, 4000);
    const voiceName = voiceForBookGemini(bookId);

    const response = await client().models.generateContent({
      model: TTS_MODEL,
      contents: [{ role: "user", parts: [{ text: cleaned }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const inline = part?.inlineData;
    if (!inline?.data) {
      throw new Error("Gemini TTS returned no audio data");
    }

    const pcm = Buffer.from(inline.data, "base64");
    const sampleRate = sampleRateFromMime(inline.mimeType);
    const wav = pcmToWav(pcm, sampleRate);
    return { buffer: wav, contentType: "audio/wav" };
  },

  async stt({ audio }: SttArgs): Promise<string> {
    const arrayBuf = await audio.arrayBuffer();
    const base64 = Buffer.from(arrayBuf).toString("base64");
    const mimeType = audio.type || "audio/webm";

    const response = await client().models.generateContent({
      model: STT_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Transcribe the spoken content of this audio clip verbatim. Respond with only the transcript — no preface, no quotation marks, no labels. If the audio is empty or unintelligible, respond with an empty string.",
            },
            {
              inlineData: { mimeType, data: base64 },
            },
          ],
        },
      ],
      config: {
        temperature: 0,
        maxOutputTokens: 1024,
      },
    });
    return (response.text ?? "").trim();
  },
};
