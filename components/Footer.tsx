export default function Footer() {
  return (
    <footer className="border-t border-ink-800 py-8 text-center text-xs text-text-muted">
      <div className="max-w-6xl mx-auto px-6">
        Booktalk is a demo. Texts from{" "}
        <a
          href="https://www.gutenberg.org"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-text-secondary"
        >
          Project Gutenberg
        </a>
        . Conversations are AI-generated and may misrepresent the books.
      </div>
    </footer>
  );
}
