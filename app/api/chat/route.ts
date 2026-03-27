import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getBookById } from "@/lib/books";
import { retrieveForBook } from "@/lib/retrieval";
import { buildContextBlock, buildSystemPrompt } from "@/lib/prompts";
import { getProvider } from "@/lib/providers";
import type { ChatMessage, RetrievedChunk } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_HISTORY_TURNS = 12;

interface ChatRequestBody {
  bookId: string;
  conversationId?: string | null;
  messages: Array<Pick<ChatMessage, "role" | "content">>;
}

export async function POST(req: Request) {
  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { bookId, messages } = body;
  let { conversationId } = body;

  if (!bookId || !Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json(
      { error: "bookId and a non-empty messages array are required" },
      { status: 400 }
    );
  }

  const book = getBookById(bookId);
  if (!book) {
    return NextResponse.json({ error: "Unknown bookId" }, { status: 404 });
  }

  const provider = getProvider();
  const missingKey =
    (provider.id === "openai" && !process.env.OPENAI_API_KEY) ||
    (provider.id === "gemini" && !process.env.GEMINI_API_KEY);
  if (missingKey) {
    return NextResponse.json(
      {
        error:
          provider.id === "gemini"
            ? "Server missing GEMINI_API_KEY"
            : "Server missing OPENAI_API_KEY",
      },
      { status: 500 }
    );
  }

  const latestUser = [...messages].reverse().find((m) => m.role === "user");
  if (!latestUser) {
    return NextResponse.json(
      { error: "No user message found" },
      { status: 400 }
    );
  }

  // Retrieval (Gutenberg in-memory). Gracefully degrades if no embeddings
  // yet, or if the active provider can't query our stored vectors.
  let retrieved: RetrievedChunk[] = [];
  if (provider.supportsRetrieval) {
    try {
      retrieved = await retrieveForBook(bookId, latestUser.content, { topK: 4 });
    } catch (err) {
      console.error("[chat] retrieval failed:", err);
    }
  }

  const systemPrompt = buildSystemPrompt(book);
  const contextBlock = buildContextBlock(retrieved);
  const trimmedHistory = messages.slice(-MAX_HISTORY_TURNS);

  let assistantContent = "";
  try {
    assistantContent = await provider.chat({
      systemPrompt,
      contextBlock,
      history: trimmedHistory.map((m) => ({ role: m.role, content: m.content })),
      temperature: 0.7,
      maxTokens: 600,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[chat] ${provider.id} failed:`, err);
    return NextResponse.json(
      { error: `Chat provider error (${provider.id})`, detail: msg },
      { status: 502 }
    );
  }

  if (!assistantContent) {
    assistantContent =
      "Forgive me, I find myself without words just now. Ask me again?";
  }

  // Persistence (best-effort). If the user is not signed in or Supabase is not
  // configured, we just return the reply without saving.
  let persistedMessageId: string | null = null;
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    if (user) {
      if (!conversationId) {
        const { data: conv, error: convErr } = await supabase
          .from("conversations")
          .insert({
            user_id: user.id,
            book_id: bookId,
            title: latestUser.content.slice(0, 60),
          })
          .select("id")
          .single();
        if (convErr) throw convErr;
        conversationId = conv.id;
      }

      await supabase.from("messages").insert([
        {
          conversation_id: conversationId,
          role: "user",
          content: latestUser.content,
        },
        {
          conversation_id: conversationId,
          role: "assistant",
          content: assistantContent,
          sources_json: retrieved,
        },
      ]);

      const { data: lastAssistant } = await supabase
        .from("messages")
        .select("id")
        .eq("conversation_id", conversationId)
        .eq("role", "assistant")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      persistedMessageId = lastAssistant?.id ?? null;
    }
  } catch (err) {
    console.warn("[chat] persistence skipped:", err);
  }

  return NextResponse.json({
    content: assistantContent,
    sources: retrieved,
    conversationId: conversationId ?? null,
    messageId: persistedMessageId,
    provider: provider.id,
  });
}
