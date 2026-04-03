// Sanitize assistant output before sending to a text-to-speech engine.
// Removes markdown artifacts, bracketed citations, and collapses whitespace
// so the voice reads clean prose.
export function stripForTts(input: string): string {
  let text = input;

  // Code fences and inline code.
  text = text.replace(/```[\s\S]*?```/g, " ");
  text = text.replace(/`([^`]+)`/g, "$1");

  // Bold / italic markdown.
  text = text.replace(/\*\*(.*?)\*\*/g, "$1");
  text = text.replace(/__(.*?)__/g, "$1");
  text = text.replace(/\*(.*?)\*/g, "$1");
  text = text.replace(/_(.*?)_/g, "$1");

  // Headings, blockquotes, list markers at line start.
  text = text.replace(/^#{1,6}\s+/gm, "");
  text = text.replace(/^>\s?/gm, "");
  text = text.replace(/^\s*[-*+]\s+/gm, "");
  text = text.replace(/^\s*\d+\.\s+/gm, "");

  // Markdown links: [label](url) -> label
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");

  // Bracketed citations like [1], [2, 3], or (passage #4).
  text = text.replace(/\[\s*\d+(?:\s*,\s*\d+)*\s*\]/g, "");
  text = text.replace(/\(passage\s*#\s*\d+\)/gi, "");

  // Stray HTML tags.
  text = text.replace(/<[^>]+>/g, "");

  // Whitespace cleanup.
  text = text.replace(/[ \t]+/g, " ");
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
}
