import { NextResponse } from "next/server";
import { getProvider } from "@/lib/providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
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

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data" },
      { status: 400 }
    );
  }

  const audio = form.get("audio");
  if (!(audio instanceof Blob)) {
    return NextResponse.json(
      { error: "Missing 'audio' file field" },
      { status: 400 }
    );
  }
  if (audio.size < 200) {
    return NextResponse.json({ text: "" });
  }

  try {
    const text = await provider.stt({ audio });
    return NextResponse.json({ text, provider: provider.id });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[stt] ${provider.id} failed:`, err);
    return NextResponse.json(
      { error: `STT provider error (${provider.id})`, detail: msg },
      { status: 502 }
    );
  }
}
