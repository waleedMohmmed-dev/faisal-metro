/**
 * Metro El Faisal — Supabase server-side client.
 *
 * SECURITY: This module reads the service-role key, which bypasses Row Level
 * Security. It must only ever be imported from server-side code (Route
 * Handlers, server components). It must NOT be imported from client
 * components, and the key comes from a non-NEXT_PUBLIC environment variable
 * so it can never be inlined into a browser bundle.
 */

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

function readUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (url) return url;
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL is missing. Set it in the environment variables."
  );
}

function readKey(): string {
  // Vercel's Supabase integration exposes the privileged key under both
  // names depending on when the project was created. Prefer the explicit
  // service-role name; accept the newer secret-key name as a fallback.
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim();
  if (key) return key;
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY is missing. Set it in Vercel environment " +
      "variables (server scope) — see .env.example. Never commit real keys."
  );
}

let client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    client = createClient(readUrl(), readKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
