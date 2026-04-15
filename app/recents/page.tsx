import { redirect } from "next/navigation";
import AppShell, { type RecentEntry } from "@/components/AppShell";
import RecentsList from "@/components/RecentsList";
import { getBookById } from "@/lib/books";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function RecentsPage() {
  const supabase = await createClient();
  const { data: userResult } = await supabase.auth.getUser();
  const user = userResult?.user;
  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/recents")}`);
  }

  // Pull the most recent conversations; fall back to [] if schema isn't
  // applied yet.
  const { data } = await supabase
    .from("conversations")
    .select("id, book_id, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(50);

  const rows = (data ?? []) as Array<{
    id: string;
    book_id: string;
    updated_at: string;
  }>;

  // De-dupe by book: one row per book, pinned to its latest conversation.
  const seen = new Set<string>();
  const entries: RecentEntry[] = [];
  for (const row of rows) {
    if (seen.has(row.book_id)) continue;
    const book = getBookById(row.book_id);
    if (!book) continue;
    seen.add(row.book_id);
    entries.push({
      book,
      conversationId: row.id,
      updatedAt: row.updated_at,
    });
  }

  const count = entries.length;
  const subtitle =
    count > 0
      ? `${count} ${count === 1 ? "book" : "books"} you've spoken with. Pick up where you left off.`
      : undefined;

  return (
    <AppShell user={user}>
      <RecentsList
        entries={entries}
        title="Recents"
        subtitle={subtitle}
        emptyMessage="You haven't started any conversations yet."
      />
    </AppShell>
  );
}
