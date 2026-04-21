import OpenAI from "openai";
import { stripForTts } from "../stripForTts";
import { voiceForBook, DEFAULT_VOICE } from "../voices";
import type { ChatArgs, LlmProvider, SttArgs, TtsArgs, TtsResult } from "./types";

const CHAT_MODEL = "gpt-4o-mini";
const TTS_MODEL = "gpt-4o-mini-tts";
const STT_MODEL = "gpt-4o-mini-transcribe";

function client(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export const openaiProvider: LlmProvider = {
  id: "openai",
  supportsRetrieval: true,

  async chat({ systemPrompt, contextBlock, history, temperature = 0.7, maxTokens = 600 }: ChatArgs) {
    const completion = await client().chat.completions.create({
      model: CHAT_MODEL,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "system", content: contextBlock },
        ...history.map((m) => ({ role: m.role, content: m.content })),
      ],
    });
    return completion.choices[0]?.message?.content?.trim() ?? "";
  },

  async tts({ text, bookId }: TtsArgs): Promise<TtsResult> {
    const cleaned = stripForTts(text).slice(0, 4000);
    const voice = bookId ? voiceForBook(bookId) : DEFAULT_VOICE;
    const speech = await client().audio.speech.create({
      model: TTS_MODEL,
      voice,
      input: cleaned,
      response_format: "mp3",
    });
    const buffer = Buffer.from(await speech.arrayBuffer());
    return { buffer, contentType: "audio/mpeg" };
  },

  async stt({ audio }: SttArgs): Promise<string> {
    const file = new File([audio], "clip.webm", {
      type: audio.type || "audio/webm",
    });
    const transcription = await client().audio.transcriptions.create({
      model: STT_MODEL,
      file,
    });
    return transcription.text ?? "";
  },
};
