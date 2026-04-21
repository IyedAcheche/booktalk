import "dotenv/config";
import { geminiProvider } from "../lib/providers/gemini";

function pass(label: string, extra = "") {
  console.log(`\x1b[32m✓\x1b[0m ${label}${extra ? " — " + extra : ""}`);
}
function fail(label: string, err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  console.log(`\x1b[31m✗\x1b[0m ${label}\n   ${msg}`);
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY missing in .env");
    process.exit(1);
  }
  console.log(
    "Provider: gemini  |  key: ***" +
      process.env.GEMINI_API_KEY.slice(-6) +
      "\n"
  );

  // 1) CHAT — same settings the app uses (temp 0.7, maxTokens 600)
  let chatText = "";
  try {
    chatText = await geminiProvider.chat({
      systemPrompt:
        "You are Sherlock Holmes, the great detective. Speak in character.",
      contextBlock: "",
      history: [
        {
          role: "user",
          content:
            "In a paragraph of about 3 sentences, describe your deductive method.",
        },
      ],
      temperature: 0.7,
      maxTokens: 600,
    });
    if (!chatText.trim()) throw new Error("empty completion");
    const chars = chatText.length;
    pass("chat", `${chars} chars → "${chatText.slice(0, 120).replace(/\s+/g, " ")}${chars > 120 ? "…" : ""}"`);
  } catch (e) {
    fail("chat", e);
  }

  // 2) TTS
  let ttsBuf: Buffer | null = null;
  let ttsType = "";
  try {
    const res = await geminiProvider.tts({
      text: "Hello there, this is a short audio test.",
    });
    ttsBuf = res.buffer;
    ttsType = res.contentType;
    if (!ttsBuf || ttsBuf.length < 200) throw new Error("suspiciously tiny audio");
    const header = ttsBuf.slice(0, 4).toString("ascii");
    if (header !== "RIFF") throw new Error(`expected RIFF header, got "${header}"`);
    pass(
      "tts",
      `${ttsBuf.length.toLocaleString()} bytes ${ttsType} (RIFF/WAV ok)`
    );
  } catch (e) {
    fail("tts", e);
  }

  // 3) STT — round-trip the TTS audio back
  if (ttsBuf) {
    try {
      const blob = new Blob([new Uint8Array(ttsBuf)], { type: "audio/wav" });
      const text = await geminiProvider.stt({ audio: blob });
      if (!text.trim()) throw new Error("empty transcript");
      pass("stt", `"${text.slice(0, 120).replace(/\s+/g, " ")}"`);
    } catch (e) {
      fail("stt", e);
    }
  } else {
    fail("stt", new Error("skipped — no TTS audio to transcribe"));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
