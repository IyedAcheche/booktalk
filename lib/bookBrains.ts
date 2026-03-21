import { promises as fs } from "node:fs";
import path from "node:path";
import type { BookEmbeddingsFile } from "./types";

// Lazy-loaded, in-memory store of embedded book chunks.
// Each book lives in data/embeddings/<bookId>.json, produced by scripts/ingest.ts.
const cache = new Map<string, BookEmbeddingsFile>();
const loading = new Map<string, Promise<BookEmbeddingsFile | null>>();

const EMBEDDINGS_DIR = path.join(process.cwd(), "data", "embeddings");

export async function loadBookBrain(
  bookId: string
): Promise<BookEmbeddingsFile | null> {
  if (cache.has(bookId)) return cache.get(bookId)!;
  if (loading.has(bookId)) return loading.get(bookId)!;

  const task = (async () => {
    const file = path.join(EMBEDDINGS_DIR, `${bookId}.json`);
    try {
      const raw = await fs.readFile(file, "utf8");
      const parsed = JSON.parse(raw) as BookEmbeddingsFile;
      cache.set(bookId, parsed);
      return parsed;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        return null;
      }
      throw err;
    } finally {
      loading.delete(bookId);
    }
  })();

  loading.set(bookId, task);
  return task;
}

export function hasBookBrain(bookId: string): boolean {
  return cache.has(bookId);
}
