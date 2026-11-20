"use server";

import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { signIn, signOut } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

export interface AuthActionResult {
  success: boolean;
  redirectTo?: string;
  error?: string;
}

const DEMO_ROLE_CREDENTIALS: Record<
  "WARGA" | "PETUGAS" | "ADMIN",
  { email: string; password: string; redirectTo: string }
> = {
  WARGA: {
    email: "warga@civiccare.id",
    password: "Password123!",
    redirectTo: "/warga/dashboard",
  },
  PETUGAS: {
    email: "petugas@civiccare.id",
    password: "Password123!",
    redirectTo: "/petugas/queue",
  },
  ADMIN: {
    email: "admin@civiccare.id",
    password: "Password123!",
    redirectTo: "/admin/dashboard",
  },
};

export async function loginWithCredentials(
  values: LoginInput
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? "Input kredensial tidak valid",
    };
  }

  const { email, password } = parsed.data;
  let targetRedirect = "/warga/dashboard";

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { role: true },
    });

    targetRedirect = getRoleHomeDashboard(existingUser?.role);

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    return {
      success: true,
      redirectTo: targetRedirect,
    };
  } catch (error) {
    if (isRedirectError(error)) {
      return {
        success: true,
        redirectTo: targetRedirect,
      };
    }

    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return {
            success: false,
            error: "Email atau password salah",
          };
        default:
          return {
            success: false,
            error: "Terjadi kesalahan saat proses autentikasi.",
          };
      }
    }

    return {
      success: false,
      error: "Gagal menghubungkan ke layanan autentikasi.",
    };
  }
}

export async function loginWithDemoRole(
  role: "WARGA" | "PETUGAS" | "ADMIN"
): Promise<AuthActionResult> {
  const demoAccount = DEMO_ROLE_CREDENTIALS[role];
  if (!demoAccount) {
    return {
      success: false,
      error: "Peran demo tidak dikenali.",
    };
  }

  try {
    await signIn("credentials", {
      email: demoAccount.email,
      password: demoAccount.password,
      redirect: false,
    });

    return {
      success: true,
      redirectTo: demoAccount.redirectTo,
    };
  } catch (error) {
    if (isRedirectError(error)) {
      return {
        success: true,
        redirectTo: demoAccount.redirectTo,
      };
    }

    if (error instanceof AuthError) {
      return {
        success: false,
        error:
          "Akun demo belum tersedia di database. Pastikan perintah 'npm run db:seed' sudah dijalankan.",
      };
    }

    return {
      success: false,
      error: "Gagal melakukan login instan demo.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
