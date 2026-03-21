#!/usr/bin/env bash
# Downloads the raw .txt of each Gutenberg book in the Booktalk catalog.
# Safe to re-run; skips existing files.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RAW_DIR="$ROOT/data/raw"
mkdir -p "$RAW_DIR"

# bookId:gutenbergId pairs (mirror lib/books.ts).
PAIRS=(
  "pride-and-prejudice:1342"
  "frankenstein:84"
  "alice-in-wonderland:11"
  "sherlock-holmes:1661"
  "meditations:2680"
  "great-gatsby:64317"
)

fetch() {
  local book_id="$1"
  local gid="$2"
  local out="$RAW_DIR/$book_id.txt"

  if [[ -s "$out" ]]; then
    echo "[skip] $book_id already downloaded"
    return
  fi

  # Try the common Gutenberg URL patterns, newest first.
  local urls=(
    "https://www.gutenberg.org/cache/epub/$gid/pg$gid.txt"
    "https://www.gutenberg.org/files/$gid/$gid-0.txt"
    "https://www.gutenberg.org/files/$gid/$gid.txt"
  )

  for url in "${urls[@]}"; do
    echo "[fetch] $book_id <- $url"
    if curl -fsSL --max-time 60 -o "$out.tmp" "$url"; then
      mv "$out.tmp" "$out"
      echo "[ok]    $book_id ($(wc -c <"$out") bytes)"
      return
    fi
  done

  rm -f "$out.tmp"
  echo "[fail]  $book_id: could not download from any URL" >&2
  exit 1
}

for pair in "${PAIRS[@]}"; do
  IFS=":" read -r book_id gid <<<"$pair"
  fetch "$book_id" "$gid"
done

echo "Done. Raw texts in $RAW_DIR"
