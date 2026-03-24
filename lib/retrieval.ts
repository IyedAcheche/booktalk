import { cosineSimilarity, embedQuery } from "./embeddings";
import { loadBookBrain } from "./bookBrains";
import type { RetrievedChunk } from "./types";

export interface RetrieveOptions {
  topK?: number;
  minScore?: number;
}

export async function retrieveForBook(
  bookId: string,
  query: string,
  opts: RetrieveOptions = {}
): Promise<RetrievedChunk[]> {
  const { topK = 4, minScore = 0.15 } = opts;

  const brain = await loadBookBrain(bookId);
  if (!brain || brain.chunks.length === 0) return [];

  const qvec = await embedQuery(query);

  const scored = brain.chunks.map((c) => ({
    index: c.index,
    text: c.text,
    score: cosineSimilarity(qvec, c.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);

  return scored.filter((s) => s.score >= minScore).slice(0, topK);
}
