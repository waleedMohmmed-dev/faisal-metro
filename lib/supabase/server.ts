/**
 * Metro El Faisal — Supabase server-side client (Phase 2B scaffolding).
 *
 * SECURITY: This module reads the service-role key, which bypasses Row Level
 * Security. It must only ever be imported from server-side code (Route
 * Handlers, server components). It must NOT be imported from client
 * components, and the key comes from a non-NEXT_PUBLIC environment variable
 * so it can never be inlined into a browser bundle.
 *
 * Phase 2B scope: the module exists and is wired up; no frontend component
 * imports it yet. The first consumer is the Phase 2D order-creation API.
 */

import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

function readKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (key) return key;
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY is missing. Set it in Vercel environment " +
      "variables (server scope) — see .env.example. Never commit real keys.",
  );
}

let client: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    const url =
      process.env.NEXT_PUBLIC_SUPABASE_URL ??
      "https://xrawolclddupqevohtbc.supabase.co";
    client = createClient(url, readKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
