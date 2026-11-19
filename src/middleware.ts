import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig, getRoleHomeDashboard } from "@/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const session = req.auth;
  const isLoggedIn = Boolean(session?.user);
  const userRole = session?.user?.role;

  // 1. Public API & Auth endpoints
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // 2. Auth Route (/login)
  if (pathname === "/login") {
    if (isLoggedIn && userRole) {
      const targetUrl = new URL(getRoleHomeDashboard(userRole), nextUrl.origin);
      return NextResponse.redirect(targetUrl);
    }
    return NextResponse.next();
  }

  // 3. Citizen Portal (/warga/*)
  if (pathname.startsWith("/warga")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl.origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (userRole !== "WARGA" && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", nextUrl.origin));
    }
    return NextResponse.next();
  }

  // 4. Officer Workspace (/petugas/*)
  if (pathname.startsWith("/petugas")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl.origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (userRole !== "PETUGAS" && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", nextUrl.origin));
    }
    return NextResponse.next();
  }

  // 5. Admin Command Center (/admin/*)
  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl.origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/unauthorized", nextUrl.origin));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|uploads/).*)",
  ],
};
