# Booktalk

Chat with the classics. Voice-first conversations grounded in public-domain books, in a Spotify-inspired dark UI.

- **Catalog**: curated Project Gutenberg texts (Austen, Shelley, Carroll, Doyle, Aurelius, Fitzgerald).
- **RAG**: in-memory retrieval over precomputed OpenAI embeddings (no pgvector).
- **Chat**: OpenAI chat completions with per-book personas and grounding passages.
- **Voice**: OpenAI TTS for playback and Whisper-style transcription for mic input.
- **Persistence**: Supabase Auth + RLS-scoped favorites, conversations, and messages.
- **Avatar**: lightweight amplitude-reactive blob tied to the TTS audio.

## 1. Prerequisites

- Node 20+
- An OpenAI API key
- A Supabase project (free tier is fine)

## 2. Install

```bash
npm install
cp .env.example .env.local
# then fill in .env.local
```

Required env vars in `.env.local` (or `.env`):

```
OPENAI_API_KEY=sk-...
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
# New Supabase projects call this a "publishable key" (sb_publishable_...).
# Older projects call it "anon key" (ey...). Either env name works.
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=ey...
SUPABASE_SERVICE_ROLE_KEY=ey...   # not required at runtime; reserved for admin tasks
```

## 3. Supabase setup (5 minutes)

Simplest flow for local dev:

1. Create a new Supabase project (free tier).
2. **SQL Editor** → paste the full contents of `supabase/schema.sql` → Run. This creates `favorites`, `conversations`, and `messages` with Row Level Security.
3. **Authentication → Providers → Email** → make sure Email is enabled. For the simplest dev experience, toggle **"Confirm email" OFF** so signup drops you straight into the app. (Keep it on for production.)
4. **Authentication → URL Configuration** → set **Site URL** to `http://localhost:3000` and add the same URL to the redirect allowlist.
5. **Project Settings → API** → copy the **Project URL** and **publishable key** (or "anon public key" on older projects) into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Restart the dev server.

How auth behaves:
- The landing page is public; hitting any **book** route while signed out redirects to `/login?next=/book/<id>` and bounces you back after sign-in.
- Email confirmation OFF → signup returns a session immediately and redirects in.
- Email confirmation ON → signup shows "check your email"; the link hits `/auth/callback` and lands on your intended destination.

## 4. Ingest the books (one-time)

Downloads the raw texts from Gutenberg, chunks them, and embeds each chunk with OpenAI. Results land in `data/embeddings/<bookId>.json`.

```bash
npm run download-books
npm run ingest
```

To ingest one book only:

```bash
npx tsx scripts/ingest.ts pride-and-prejudice
```

The app falls back gracefully if a given book has no embeddings yet — answers become less grounded but still in-persona.

## 5. Run

```bash
npm run dev
```

Open http://localhost:3000. Sign up, pick a book, chat, and tap the mic.

## 6. Architecture

```
app/
  page.tsx              # landing + library
  book/[id]/page.tsx    # chat page (server-rendered)
  api/chat/route.ts     # RAG + OpenAI chat + Supabase persistence
  api/tts/route.ts      # OpenAI TTS (mp3 audio stream)
  api/stt/route.ts      # OpenAI transcription
  api/favorites/route.ts
  api/conversations/route.ts
  auth/callback/route.ts
  login/page.tsx
components/             # Navbar, Hero, Library, BookCard, ChatHeader,
                        # ChatWindow, MessageBubble, ChatInput, SourceList,
                        # VoiceAvatar, HowItWorks, Footer
lib/
  books.ts              # catalog
  types.ts              # shared TS types
  prompts.ts            # per-book system prompts
  voices.ts             # per-book OpenAI TTS voices
  bookColors.ts         # per-book accents
  embeddings.ts         # OpenAI embeddings helpers + cosine sim
  retrieval.ts          # topK retrieval given a query
  bookBrains.ts         # lazy JSON loader + in-memory cache
  stripForTts.ts        # markdown stripper for TTS
  supabase/{client,server,middleware}.ts
scripts/
  download-books.sh     # fetches Gutenberg .txt files
  ingest.ts             # chunks + embeds + writes JSON brains
supabase/schema.sql     # tables + RLS
```

## 7. Swapping TTS providers (ElevenLabs, etc.)

`app/api/tts/route.ts` is the only place TTS is called. To add ElevenLabs, create `lib/tts/elevenlabs.ts` with a `synthesize(text, voiceId)` function and swap it in the route behind a `TTS_PROVIDER` env var. Chat and retrieval are unaffected.

## 8. Notes & limits

- The `lucide-react` version installed is whatever `@latest` resolves to at install time; if any icon import breaks, run `npm install lucide-react@latest` and it should be fine.
- Embeddings files can be large (~10 MB per book). They are not gitignored so the app works out of the box once ingested on the machine that owns the repo. If you deploy, ingest on the build machine or commit the JSON files.
- For production, set proper CORS + Supabase redirect URLs and rotate the service role key securely.
