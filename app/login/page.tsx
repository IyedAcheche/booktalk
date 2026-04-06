"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginShell />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const nextPath = sanitizeNext(searchParams.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "error"; message: string }
    | { kind: "info"; message: string }
  >({ kind: "idle" });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const hasKey =
      !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !hasKey) {
      setStatus({
        kind: "error",
        message:
          "Supabase isn't configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env (see README step 3).",
      });
      return;
    }

    setStatus({ kind: "loading" });
    const supabase = createClient();

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setStatus({ kind: "error", message: friendlyError(error.message) });
      } else {
        window.location.href = nextPath;
      }
      return;
    }

    // Sign up.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${
          window.location.origin
        }/auth/callback?next=${encodeURIComponent(nextPath)}`,
      },
    });
    if (error) {
      setStatus({ kind: "error", message: friendlyError(error.message) });
      return;
    }
    // When Supabase "Confirm email" is disabled (the simplest dev setup),
    // signUp returns a session directly and we can drop the user in.
    if (data.session) {
      window.location.href = nextPath;
      return;
    }
    setStatus({
      kind: "info",
      message: "Account created. Check your email to confirm, then sign in.",
    });
    setMode("signin");
  }

  return (
    <LoginShell>
      <h1 className="text-2xl font-bold text-text-primary mb-1">
        {mode === "signin" ? "Welcome back" : "Create an account"}
      </h1>
      <p className="text-text-secondary text-sm mb-6">
        {mode === "signin"
          ? "Sign in to open the library and keep your conversations."
          : "Sign up to start collecting books and chats."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="text-xs uppercase tracking-wider text-text-secondary">
            Email
          </span>
          <div className="mt-1 flex items-center gap-2 bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 focus-within:border-accent transition-colors">
            <Mail className="w-4 h-4 text-text-muted" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="bg-transparent flex-1 outline-none text-text-primary text-sm"
              placeholder="you@example.com"
            />
          </div>
        </label>

        <label className="block">
          <span className="text-xs uppercase tracking-wider text-text-secondary">
            Password
          </span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={
              mode === "signin" ? "current-password" : "new-password"
            }
            className="mt-1 w-full bg-ink-800 border border-ink-600 rounded-lg px-3 py-2 outline-none focus:border-accent text-text-primary text-sm transition-colors"
            placeholder="At least 6 characters"
          />
        </label>

        {status.kind === "error" && (
          <p className="text-sm text-red-400">{status.message}</p>
        )}
        {status.kind === "info" && (
          <p className="text-sm text-accent">{status.message}</p>
        )}

        <button
          type="submit"
          disabled={status.kind === "loading"}
          className="w-full bg-accent hover:bg-accent-hover text-ink-950 font-semibold rounded-full py-2.5 text-sm shadow-[0_0_24px_rgba(224,179,68,0.25)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status.kind === "loading"
            ? "Working…"
            : mode === "signin"
            ? "Sign in"
            : "Sign up"}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-text-secondary">
        {mode === "signin" ? (
          <>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("signup")}
              className="text-accent hover:underline"
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("signin")}
              className="text-accent hover:underline"
            >
              Sign in
            </button>
          </>
        )}
      </div>
    </LoginShell>
  );
}

function LoginShell({ children }: { children?: React.ReactNode }) {
  return (
    <main className="relative min-h-screen flex items-center justify-center bg-ink-950 px-4 overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 40% at 50% 0%, rgba(224,179,68,0.12) 0%, transparent 70%)",
        }}
      />
      <div className="relative w-full max-w-md bg-ink-900/90 backdrop-blur rounded-2xl shadow-card p-8 border border-ink-700">
        <Link
          href="/"
          className="inline-flex items-center mb-6 hover:opacity-80 transition"
          aria-label="Booktalk home"
        >
          <Logo size={30} withWordmark />
        </Link>
        {children}
      </div>
    </main>
  );
}

// Only allow relative, in-app paths as redirect targets.
function sanitizeNext(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/")) return "/";
  if (raw.startsWith("//")) return "/";
  return raw;
}

function friendlyError(msg: string): string {
  if (/invalid login credentials/i.test(msg)) return "Wrong email or password.";
  if (/user already registered/i.test(msg))
    return "That email is already registered. Try signing in.";
  if (/email not confirmed/i.test(msg))
    return "Please confirm your email first — check your inbox.";
  if (/password should be at least/i.test(msg))
    return "Password must be at least 6 characters.";
  return msg;
}
