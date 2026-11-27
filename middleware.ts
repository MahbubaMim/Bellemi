import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "bellemi_session";
// Must match the dev-only fallback in lib/env.ts. Set AUTH_SECRET in your environment.
const AUTH_SECRET = process.env.AUTH_SECRET || "dev-only-insecure-secret-set-AUTH_SECRET-in-env";
const SECRET_KEY = new TextEncoder().encode(AUTH_SECRET);

export async function middleware(request: any) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  // Protect /account, /admin and /api/admin routes
  const isAccountRoute = pathname.startsWith("/account");
  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminApiRoute = pathname.startsWith("/api/admin");

  if (isAdminApiRoute) {
    if (!token) {
      return NextResponse.json({ error: "Unauthorized: Sign in required" }, { status: 401 });
    }
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      if (payload.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden: Admin privileges required" }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
    }
  }

  if (isAccountRoute || isAdminRoute) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      const userRole = payload.role as string;

      // Only ADMIN can access /admin
      if (isAdminRoute && userRole !== "ADMIN") {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } catch {
      // Invalid or expired token
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      const response = NextResponse.redirect(loginUrl);
      response.cookies.delete(COOKIE_NAME);
      return response;
    }
  }

  // Redirect authenticated users away from /login & /register
  const isAuthRoute = pathname === "/login" || pathname === "/register";
  if (isAuthRoute && token) {
    try {
      const { payload } = await jwtVerify(token, SECRET_KEY);
      if (payload.userId) {
        return NextResponse.redirect(new URL("/account", request.url));
      }
    } catch {
      // If token is invalid, let them view login/register
    }
  }

  const response = NextResponse.next();

  // Add security headers
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), browsing-topics=()"
  );

  return response;
}

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/login",
    "/register",
  ],
};
