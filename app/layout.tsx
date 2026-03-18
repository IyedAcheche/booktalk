import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "booktalk — where the books speak back",
  description:
    "A quiet room behind a door. Step inside and hear the classics in their own voices, line by line. Voice-first conversations with public-domain books.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-950 text-text-primary">
        {children}
      </body>
    </html>
  );
}
