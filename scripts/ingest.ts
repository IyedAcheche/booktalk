/**
 * Ingestion: takes data/raw/<bookId>.txt (Project Gutenberg text) and
 * produces data/embeddings/<bookId>.json with pre-computed chunk embeddings.
 *
 * Run with:
 *   npm run download-books
 *   npm run ingest
 */
import "dotenv/config";
import { promises as fs } from "node:fs";
import path from "node:path";
import { BOOKS } from "../lib/books";
import { EMBEDDING_DIM, EMBEDDING_MODEL, embedTexts } from "../lib/embeddings";
import type { BookEmbeddingsFile } from "../lib/types";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "data", "raw");
const OUT_DIR = path.join(ROOT, "data", "embeddings");

const TARGET_WORDS_PER_CHUNK = 320;
const CHUNK_OVERLAP_WORDS = 48;

function stripGutenbergBoilerplate(raw: string): string {
  const startRe = /\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG[^*]*\*\*\*/i;
  const endRe = /\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG[^*]*\*\*\*/i;
  const s = raw.search(startRe);
  const e = raw.search(endRe);

  let body = raw;
  if (s >= 0) {
    const afterMarker = raw.indexOf("\n", s);
    body = raw.slice(afterMarker >= 0 ? afterMarker + 1 : s);
  }
  if (e >= 0) {
    const absEnd = (s >= 0 ? raw.indexOf("\n", s) + 1 : 0) + body.search(endRe);
    body = raw.slice(s >= 0 ? raw.indexOf("\n", s) + 1 : 0, absEnd >= 0 ? absEnd : body.length);
  }
  return body;
}

function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \u00a0]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, " ").trim())
    .filter((p) => p.length > 0);
}

function chunkParagraphs(paragraphs: string[]): string[] {
  const chunks: string[] = [];
  let buf: string[] = [];
  let count = 0;

  const flush = () => {
    if (buf.length === 0) return;
    chunks.push(buf.join(" ").trim());
    // Keep last N words as overlap for the next chunk to preserve context.
    const tail = buf.join(" ").split(/\s+/).slice(-CHUNK_OVERLAP_WORDS);
    buf = tail.length ? [tail.join(" ")] : [];
    count = tail.length;
  };

  for (const p of paragraphs) {
    const words = p.split(/\s+/).length;
    if (count + words > TARGET_WORDS_PER_CHUNK && count > 0) flush();
    buf.push(p);
    count += words;
  }
  flush();

  return chunks.filter((c) => c.split(/\s+/).length >= 30);
}

async function ingestBook(bookId: string): Promise<void> {
  const rawPath = path.join(RAW_DIR, `${bookId}.txt`);
  const outPath = path.join(OUT_DIR, `${bookId}.json`);

  let raw: string;
  try {
    raw = await fs.readFile(rawPath, "utf8");
  } catch {
    console.warn(`[skip] ${bookId}: no raw file at ${rawPath} (run download-books.sh)`);
    return;
  }

  const body = normalizeWhitespace(stripGutenbergBoilerplate(raw));
  const paragraphs = splitIntoParagraphs(body);
  const chunks = chunkParagraphs(paragraphs);
  console.log(`[${bookId}] ${paragraphs.length} paragraphs -> ${chunks.length} chunks`);

  if (chunks.length === 0) {
    console.warn(`[${bookId}] no chunks produced, skipping`);
    return;
  }

  console.log(`[${bookId}] embedding ${chunks.length} chunks...`);
  const vectors = await embedTexts(chunks);

  const file: BookEmbeddingsFile = {
    bookId,
    model: EMBEDDING_MODEL,
    dim: EMBEDDING_DIM,
    chunks: chunks.map((text, index) => ({
      index,
      text,
      embedding: vectors[index],
    })),
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(file));
  console.log(`[${bookId}] wrote ${outPath} (${chunks.length} chunks)`);
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("OPENAI_API_KEY is not set. Add it to .env.local.");
    process.exit(1);
  }

  const arg = process.argv[2];
  const targets = arg ? [arg] : BOOKS.map((b) => b.id);

  for (const id of targets) {
    try {
      await ingestBook(id);
    } catch (err) {
      console.error(`[${id}] ingestion failed:`, err);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
