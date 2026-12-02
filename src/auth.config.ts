import type { NextAuthConfig } from "next-auth";
import type { Role } from "@prisma/client";

export function getRoleHomeDashboard(role?: Role | string): string {
  switch (role) {
    case "ADMIN":
      return "/admin/dashboard";
    case "PETUGAS":
      return "/petugas/queue";
    case "WARGA":
    default:
      return "/warga/dashboard";
  }
}

export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
