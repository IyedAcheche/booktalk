import type { RetrievedChunk } from "../types";

export interface ChatTurn {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatArgs {
  systemPrompt: string;
  contextBlock: string;
  history: ChatTurn[];
  temperature?: number;
  maxTokens?: number;
}

export interface TtsArgs {
  text: string;
  bookId?: string;
}

export interface TtsResult {
  buffer: Buffer;
  contentType: string; // e.g. "audio/mpeg" or "audio/wav"
}

export interface SttArgs {
  audio: Blob;
}

export interface LlmProvider {
  id: "openai" | "gemini";
  chat(args: ChatArgs): Promise<string>;
  tts(args: TtsArgs): Promise<TtsResult>;
  stt(args: SttArgs): Promise<string>;
  /**
   * Whether book retrieval should run for this provider. Our stored
   * embeddings are OpenAI-native (1536-dim), so cross-provider querying
   * is semantically meaningless.
   */
  supportsRetrieval: boolean;
}

// Re-export for convenience.
export type { RetrievedChunk };
