import { NextResponse } from "next/server";
import { getProvider } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { text?: string; bookId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = (body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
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

  try {
    const { buffer, contentType } = await provider.tts({
      text,
      bookId: body.bookId,
    });
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[tts] ${provider.id} failed:`, err);
    return NextResponse.json(
      { error: `TTS provider error (${provider.id})`, detail: msg },
      { status: 502 }
    );
  }
}
