/**
 * Metro El Faisal — Supabase middleware (edge-safe) client.
 *
 * This module is imported ONLY from `middleware.ts`, which runs in the Edge
 * runtime. It must NOT import `next/headers` (cookies()) because that API is
 * unavailable in the Edge runtime; instead the request/response cookie jars
 * are supplied explicitly. Keeping it separate from `ssr.ts` prevents the
 * Node-only `next/headers` import from leaking into the edge bundle.
 */

import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export function createMiddlewareSSRClient(request: NextRequest, response: NextResponse) {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );
}
