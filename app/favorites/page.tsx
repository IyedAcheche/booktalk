import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import BookCatalog from "@/components/BookCatalog";
import { getBookById } from "@/lib/books";
import { createClient } from "@/lib/supabase/server";
import type { Book } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data: userResult } = await supabase.auth.getUser();
  const user = userResult?.user;
  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/favorites")}`);
  }

  // Fetch the user's favorites. If the table doesn't exist yet (schema not
  // applied) we gracefully fall back to an empty list.
  const { data: favRows } = await supabase
    .from("favorites")
    .select("book_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (favRows ?? []) as Array<{ book_id: string; created_at: string }>;
  const favoriteBooks = rows
    .map((r) => getBookById(r.book_id))
    .filter((b): b is Book => !!b);

  const count = favoriteBooks.length;
  const subtitle =
    count > 0
      ? `${count} ${count === 1 ? "book" : "books"} you've starred. Jump back in.`
      : "Open any book and tap the heart — they'll all live here.";

  return (
    <AppShell user={user}>
      <BookCatalog
        books={favoriteBooks}
        title="Favorites"
        subtitle={subtitle}
        searchPlaceholder="Search your favorites…"
        emptyMessage="No favorites yet."
      />
    </AppShell>
  );
}
