import { openaiProvider } from "./openai";
import { geminiProvider } from "./gemini";
import type { LlmProvider } from "./types";

export type { ChatArgs, ChatTurn, LlmProvider, SttArgs, TtsArgs, TtsResult } from "./types";

/**
 * Pick the active LLM provider based on LLM_PROVIDER env var.
 *   LLM_PROVIDER=gemini   → Google Gemini (chat, TTS, STT); retrieval disabled
 *   LLM_PROVIDER=openai   → OpenAI (default)
 */
export function getProvider(): LlmProvider {
  const raw = (process.env.LLM_PROVIDER ?? "openai").trim().toLowerCase();
  if (raw === "gemini") return geminiProvider;
  return openaiProvider;
}
