import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client, created from the project URL + the secret
 * (service_role) key. Server routes use it to read/write bypassing RLS.
 *
 * Returns null when Supabase is not configured, so the app falls back to the
 * local `.data` file store (keeps local dev + tests working with no secrets).
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const secret = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();

/** The Storage bucket that holds authentic product media (GLB models + photos). */
export const MEDIA_BUCKET = "product-media";

let cached: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!url || !secret) return null;
  if (!cached) {
    cached = createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        // Next.js App Router caches fetch() GETs by default, which would serve a
        // stale read right after a write. Force every REST call to be uncached.
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    });
  }
  return cached;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(url && secret);
}
