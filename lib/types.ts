export type BookId = string;

export type PersonaTone =
  | "witty-regency"
  | "brooding-gothic"
  | "whimsical-dreamlike"
  | "analytical-victorian"
  | "stoic-measured"
  | "lyrical-jazz-age";

export interface Book {
  id: BookId;
  title: string;
  author: string;
  year: number;
  gutenbergId: number;
  coverUrl: string;
  tagline: string;
  description: string;
  persona: {
    speakerName: string; // e.g. "Jane Austen", "The Narrator of Frankenstein"
    tone: PersonaTone;
    voice: string; // OpenAI TTS voice id
    accentColor: string; // hex, Spotify-card accent
  };
}

export type MessageRole = "user" | "assistant" | "system";

export interface RetrievedChunk {
  index: number;
  text: string;
  score: number;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  sources?: RetrievedChunk[];
  createdAt: string;
}

export interface Conversation {
  id: string;
  userId: string;
  bookId: BookId;
  title: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedMessageRow {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  sources_json: RetrievedChunk[] | null;
  audio_meta: Record<string, unknown> | null;
  created_at: string;
}

export interface BookEmbeddingsFile {
  bookId: BookId;
  model: string;
  dim: number;
  chunks: Array<{
    index: number;
    text: string;
    embedding: number[];
  }>;
}
