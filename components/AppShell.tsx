import type { User } from "@supabase/supabase-js";
import Sidebar from "./Sidebar";
import { getBookById } from "@/lib/books";
import { createClient } from "@/lib/supabase/server";
import type { Book } from "@/lib/types";

export interface RecentEntry {
  book: Book;
  conversationId: string;
  updatedAt: string;
}

interface AppShellProps {
  user: User;
  children: React.ReactNode;
}

/**
 * Authenticated application shell.
 * Reads the user's favorites + recent conversations so the sidebar can render
 * them inline. Each page is still free to refetch its own canonical list.
 */
export default async function AppShell({ user, children }: AppShellProps) {
  const supabase = await createClient();

  const [favRes, convRes] = await Promise.all([
    supabase
      .from("favorites")
      .select("book_id, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("conversations")
      .select("id, book_id, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(30),
  ]);

  const favRows = (favRes.data ?? []) as Array<{
    book_id: string;
    created_at: string;
  }>;
  const favorites: Book[] = favRows
    .map((r) => getBookById(r.book_id))
    .filter((b): b is Book => !!b);

  const convRows = (convRes.data ?? []) as Array<{
    id: string;
    book_id: string;
    updated_at: string;
  }>;
  // De-dupe by book so "Recents" shows each book once, at its most recent chat.
  const seen = new Set<string>();
  const recents: RecentEntry[] = [];
  for (const row of convRows) {
    if (seen.has(row.book_id)) continue;
    const book = getBookById(row.book_id);
    if (!book) continue;
    seen.add(row.book_id);
    recents.push({
      book,
      conversationId: row.id,
      updatedAt: row.updated_at,
    });
  }

  return (
    <div className="min-h-screen bg-ink-950 text-text-primary">
      <Sidebar
        userEmail={user.email ?? null}
        favorites={favorites}
        recents={recents}
      />
      <div className="md:ml-64 lg:ml-72">{children}</div>
    </div>
  );
}
