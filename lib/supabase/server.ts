import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

// Server component / route handler Supabase client.
// Uses cookies() from next/headers so auth state follows the user.
// When Supabase env is missing we return a stub whose `auth.getUser()`
// resolves to { data: { user: null } } so downstream code can treat the
// user as "signed out" without crashing.
export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Accept both the new "publishable key" name and the legacy "anon key" name.
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return makeStubClient();
  }
  const cookieStore = await cookies();
  return createServerClient(
    url,
    key,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // setAll was called from a Server Component; safe to ignore
            // as middleware will refresh sessions instead.
          }
        },
      },
    }
  );
}

// Minimal stand-in so pages and routes can render without a configured
// Supabase project. Always returns "no user" and no-op queries.
function makeStubClient() {
  const emptyQuery = {
    select: () => emptyQuery,
    insert: () => emptyQuery,
    upsert: () => emptyQuery,
    update: () => emptyQuery,
    delete: () => emptyQuery,
    eq: () => emptyQuery,
    order: () => emptyQuery,
    limit: () => emptyQuery,
    maybeSingle: async () => ({ data: null, error: null }),
    single: async () => ({ data: null, error: null }),
    then: (resolve: (v: { data: unknown[]; error: null }) => unknown) =>
      resolve({ data: [], error: null }),
  };
  return {
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      signOut: async () => ({ error: null }),
      exchangeCodeForSession: async () => ({ error: null }),
    },
    from: () => emptyQuery,
  } as unknown as ReturnType<typeof createServerClient>;
}
