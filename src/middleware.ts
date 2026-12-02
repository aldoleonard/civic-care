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

  // 1. Explicitly Public Routes: "/", "/blog", "/blog/*", "/api/auth/*"
  if (
    pathname === "/" ||
    pathname === "/blog" ||
    pathname.startsWith("/blog/") ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  // 2. Auth Route ("/login"): redirect authenticated users to their role dashboard
  if (pathname === "/login") {
    if (isLoggedIn && userRole) {
      const targetUrl = new URL(
        getRoleHomeDashboard(userRole),
        nextUrl.origin
      );
      return NextResponse.redirect(targetUrl);
    }
    return NextResponse.next();
  }

  // 3. Citizen Portal ("/warga/*"): WARGA or ADMIN only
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

  // 4. Officer Workspace ("/petugas/*"): PETUGAS or ADMIN only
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

  // 5. Admin Command Center ("/admin/*"): ADMIN only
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

  // 6. Account Settings ("/settings/*"): Any authenticated user
  if (pathname.startsWith("/settings")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", nextUrl.origin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|uploads/|images/).*)"],
};
