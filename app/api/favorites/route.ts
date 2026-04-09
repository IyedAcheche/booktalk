import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) return NextResponse.json({ favorites: [] });

  const { data, error } = await supabase
    .from("favorites")
    .select("book_id")
    .eq("user_id", user.id);

  if (error) {
    console.error("[favorites GET]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({
    favorites: ((data ?? []) as Array<{ book_id: string }>).map(
      (r) => r.book_id
    ),
  });
}

export async function POST(req: Request) {
  const { bookId, favorite } = (await req.json()) as {
    bookId: string;
    favorite: boolean;
  };

  if (!bookId) {
    return NextResponse.json({ error: "bookId required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (favorite) {
    const { error } = await supabase
      .from("favorites")
      .upsert({ user_id: user.id, book_id: bookId });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  } else {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("book_id", bookId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true, bookId, favorite });
}
