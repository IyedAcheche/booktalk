import { notFound, redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import BookChatClient from "@/components/BookChatClient";
import { getBookById, BOOKS } from "@/lib/books";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessage, RetrievedChunk } from "@/lib/types";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ id: b.id }));
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BookPage({ params }: PageProps) {
  const { id } = await params;
  const book = getBookById(id);
  if (!book) notFound();

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  // Booktalk is a private room: you must sign in to talk with a book.
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/book/${book.id}`)}`);
  }

  let isFavorite = false;
  let initialConversationId: string | null = null;
  let initialMessages: ChatMessage[] = [];

  if (user) {
    const [{ data: favRows }, { data: convRows }] = await Promise.all([
      supabase
        .from("favorites")
        .select("book_id")
        .eq("user_id", user.id)
        .eq("book_id", book.id)
        .maybeSingle(),
      supabase
        .from("conversations")
        .select("id")
        .eq("user_id", user.id)
        .eq("book_id", book.id)
        .order("updated_at", { ascending: false })
        .limit(1),
    ]);

    isFavorite = !!favRows;
    const conv = convRows?.[0];
    if (conv) {
      initialConversationId = conv.id;
      const { data: msgRows } = await supabase
        .from("messages")
        .select("id, role, content, sources_json, created_at")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: true });
      type DbMsg = {
        id: string;
        role: string;
        content: string;
        sources_json: RetrievedChunk[] | null;
        created_at: string;
      };
      initialMessages = ((msgRows ?? []) as DbMsg[]).map((m) => ({
        id: m.id,
        role: m.role as ChatMessage["role"],
        content: m.content,
        sources: m.sources_json ?? undefined,
        createdAt: m.created_at,
      }));
    }
  }

  return (
    <>
      <Navbar />
      <BookChatClient
        book={book}
        isAuthed={!!user}
        initialFavorite={isFavorite}
        initialConversationId={initialConversationId}
        initialMessages={initialMessages}
      />
    </>
  );
}
