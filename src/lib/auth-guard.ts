import { cache } from "react";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { prisma } from "@/lib/prisma";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/**
 * Re-verifies the authenticated user against PostgreSQL so deactivated accounts
 * (`isActive: false`) and demoted roles take effect immediately instead of waiting
 * for stateless JWT expiration.
 */
const resolveActiveUserFromSession = cache(
  async (): Promise<AuthenticatedUser | null> => {
    const session = await auth();
    if (!session?.user?.id) {
      return null;
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!dbUser || !dbUser.isActive) {
      return null;
    }

    return {
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    };
  }
);

export async function requireAuth(): Promise<AuthenticatedUser> {
  const user = await resolveActiveUserFromSession();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(
  allowedRoles: Role[]
): Promise<AuthenticatedUser> {
  const user = await requireAuth();

  if (!allowedRoles.includes(user.role)) {
    redirect("/unauthorized");
  }

  return user;
}

/**
 * Shared DB-revalidated auth & RBAC guard for Next.js Route Handlers (`/api/*`).
 */
export async function requireApiUser(
  allowedRoles?: Role[]
): Promise<
  | { user: AuthenticatedUser; errorResponse: null }
  | { user: null; errorResponse: NextResponse }
> {
  const user = await resolveActiveUserFromSession();

  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Autentikasi diperlukan atau akun telah dinonaktifkan." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Akses ditolak untuk peran akun Anda." },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

export { getRoleHomeDashboard };
