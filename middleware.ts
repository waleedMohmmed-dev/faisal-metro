import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createMiddlewareSSRClient } from "@/lib/supabase/middleware-client";

const protectedPaths = ["/admin"];
const authPaths = ["/admin/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path) && pathname !== "/admin/login"
  );
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path));

  // Forward the current pathname to server components via a request header.
  // The /admin layout redirects unauthenticated users to /admin/login, so it
  // must be told it is serving the login page itself — otherwise it would
  // redirect /admin/login to /admin/login, an infinite redirect loop.
  const requestHeaders = new Headers(request.headers);
  if (isProtectedPath || isAuthPath) {
    requestHeaders.set("x-admin-pathname", pathname);
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  const supabase = createMiddlewareSSRClient(request, response);
  const { data: { user } } = await supabase.auth.getUser();

  // If accessing protected area without user session, redirect to login
  if (isProtectedPath && !user) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If accessing login page while authenticated, redirect to admin
  if (isAuthPath && user) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
