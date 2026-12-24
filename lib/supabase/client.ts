/**
 * Metro El Faisal — public Supabase client (Phase 2C).
 *
 * This client uses the PUBLIC (publishable) key and therefore only ever gets
 * whatever the Row Level Security policies allow. It is safe to import from
 * both server and client code, but it CANNOT read private data such as
 * `orders` / `order_items` (no public read policies exist for those), and it
 * can only read the whitelisted public `store_settings` keys.
 *
 * Do NOT use this client to write to the catalog. Writing happens later
 * (Phase 3 dashboard / Phase 2D orders) through the service-role client in
 * `lib/supabase/server.ts`.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function readEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase env vars are missing. Set NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see .env.example / .env.local). " +
        "On Vercel these must be configured as Project Environment Variables " +
        "so they are inlined at build time."
    );
  }
  return { url, key };
}

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (client) return client;
  const { url, key } = readEnv();
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
