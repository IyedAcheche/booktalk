import { getBookById } from "./books";

const FALLBACK_ACCENT = "#e0b344";

export function accentForBook(bookId: string): string {
  return getBookById(bookId)?.persona.accentColor ?? FALLBACK_ACCENT;
}

// Produces a CSS linear-gradient tuned to the book's accent hue.
// Used as the hero "shelf" backdrop on the chat page.
export function gradientForBook(bookId: string): string {
  const accent = accentForBook(bookId);
  return `linear-gradient(180deg, ${accent}33 0%, ${accent}14 35%, #121212 85%)`;
}
