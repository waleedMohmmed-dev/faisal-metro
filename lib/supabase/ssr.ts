/**
 * Metro El Faisal — Supabase SSR (server) client + admin authorization helpers.
 *
 * SERVER-ONLY. This module imports `next/headers` (cookies()) and is meant to
 * be imported from server components, server actions, and route handlers on
 * the Node runtime. It must NOT be imported from `middleware.ts` (which is
 * edge-safe) — that path uses `@/lib/supabase/middleware-client.ts` instead,
 * to keep the Node-only `next/headers` import out of the edge bundle.
 *
 * The client is created with the PUBLISHABLE key and the owner's authenticated
 * session cookies. All admin reads/writes are then gated by the Row Level
 * Security policies on `products` / `categories` / `admin_users` (see
 * migration 0012), which check `exists (admin_users.id = auth.uid())`. The
 * service-role key is never involved on this path.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createSSRClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
          }
        },
      },
    }
  );
}

export async function getAdminUser() {
  const supabase = await createSSRClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: adminRecord, error } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !adminRecord) return null;
  return user;
}

export async function authorizeAdmin() {
  const user = await getAdminUser();
  if (!user) {
    throw new Error("غير مصرح لك بالوصول.");
  }
  return user;
}
