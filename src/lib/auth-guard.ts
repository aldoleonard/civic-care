import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { auth } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export async function requireAuth(): Promise<AuthenticatedUser> {
  const session = await auth();

  if (!session?.user?.id || !session?.user?.role) {
    redirect("/login");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "Pengguna CivicCare",
    email: session.user.email ?? "",
    role: session.user.role,
  };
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

export { getRoleHomeDashboard };
