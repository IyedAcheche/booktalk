import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// GET /api/conversations?bookId=<id>
// Returns the latest conversation (with messages) for the signed-in user & book.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const bookId = url.searchParams.get("bookId");
  if (!bookId) {
    return NextResponse.json({ error: "bookId required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return NextResponse.json({ conversation: null, messages: [] });
  }

  const { data: convs, error: convErr } = await supabase
    .from("conversations")
    .select("id, book_id, title, created_at, updated_at")
    .eq("user_id", user.id)
    .eq("book_id", bookId)
    .order("updated_at", { ascending: false })
    .limit(1);

  if (convErr) {
    return NextResponse.json({ error: convErr.message }, { status: 500 });
  }
  const conv = convs?.[0];
  if (!conv) {
    return NextResponse.json({ conversation: null, messages: [] });
  }

  const { data: msgs, error: msgErr } = await supabase
    .from("messages")
    .select("id, role, content, sources_json, created_at")
    .eq("conversation_id", conv.id)
    .order("created_at", { ascending: true });

  if (msgErr) {
    return NextResponse.json({ error: msgErr.message }, { status: 500 });
  }

  return NextResponse.json({ conversation: conv, messages: msgs ?? [] });
}

// POST /api/conversations { bookId } -> creates a new empty conversation
export async function POST(req: Request) {
  const { bookId } = (await req.json()) as { bookId: string };
  if (!bookId) {
    return NextResponse.json({ error: "bookId required" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, book_id: bookId, title: null })
    .select("id, book_id, title, created_at, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ conversation: data, messages: [] });
}
