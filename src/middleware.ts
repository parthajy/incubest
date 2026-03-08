import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const sessionCookie = req.cookies.get("session");

  // Public routes
  const publicPaths = ["/", "/login", "/register", "/invite", "/api/auth/login", "/api/auth/register", "/api/auth/validate-invite"];
  if (publicPaths.some((p) => pathname === p || pathname.startsWith("/api/auth/"))) {
    return NextResponse.next();
  }

  // Protected dashboard routes - redirect to login if no session
  if ((pathname.startsWith("/incubator") || pathname.startsWith("/startup")) && !sessionCookie) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Protected API routes
  if (pathname.startsWith("/api/") && !sessionCookie) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
