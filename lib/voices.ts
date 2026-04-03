import { getBookById } from "./books";

// OpenAI TTS voices available: alloy, ash, ballad, coral, echo,
// fable, nova, onyx, sage, shimmer. We use a conservative subset.
export const DEFAULT_VOICE = "alloy";

export function voiceForBook(bookId: string): string {
  const book = getBookById(bookId);
  return book?.persona.voice ?? DEFAULT_VOICE;
}
