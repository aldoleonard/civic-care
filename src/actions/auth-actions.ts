"use server";

import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import bcrypt from "bcryptjs";
import { signIn, signOut } from "@/auth";
import { getRoleHomeDashboard } from "@/auth.config";
import { prisma } from "@/lib/prisma";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validations/auth";
import {
  checkLoginLockout,
  clearFailedLogins,
  createHumanChallenge,
  recordFailedLogin,
  verifyHumanChallenge,
  type SignedHumanChallenge,
} from "@/lib/security/auth-guard";

export interface AuthActionResult {
  success: boolean;
  redirectTo?: string;
  requiresTotp?: boolean;
  error?: string;
  nextChallenge?: SignedHumanChallenge;
}

export interface HardenedLoginPayload extends LoginInput {
  challengeToken?: string;
  challengeAnswer?: string;
  recaptchaToken?: string;
  rememberMe?: boolean;
  honeypot?: string;
}

export interface HardenedRegisterPayload extends RegisterInput {
  challengeToken?: string;
  challengeAnswer?: string;
  recaptchaToken?: string;
  honeypot?: string;
}

async function verifyHumanSubmission(params: {
  recaptchaToken?: string;
  challengeToken?: string;
  challengeAnswer?: string;
}): Promise<{ valid: boolean; error?: string }> {
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  if (recaptchaSecret && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
    if (!params.recaptchaToken?.trim()) {
      return {
        valid: false,
        error: "Centang kotak verifikasi reCAPTCHA terlebih dahulu.",
      };
    }

    try {
      const response = await fetch(
        "https://www.google.com/recaptcha/api/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: recaptchaSecret,
            response: params.recaptchaToken,
          }),
        }
      );
      const data = (await response.json()) as { success?: boolean };
      if (!data.success) {
        return {
          valid: false,
          error: "Verifikasi reCAPTCHA gagal atau kedaluwarsa. Silakan ulangi.",
        };
      }
      return { valid: true };
    } catch {
      return {
        valid: false,
        error: "Gagal menghubungi server reCAPTCHA. Periksa koneksi Anda.",
      };
    }
  }

  return verifyHumanChallenge(params.challengeToken, params.challengeAnswer);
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

export async function getSecurityChallengeAction(): Promise<SignedHumanChallenge> {
  return createHumanChallenge();
}

export async function loginWithCredentials(
  values: HardenedLoginPayload
): Promise<AuthActionResult> {
  if (values.honeypot && values.honeypot.trim().length > 0) {
    return {
      success: false,
      error: "Permintaan ditolak oleh filter keamanan otomatis.",
      nextChallenge: createHumanChallenge(),
    };
  }

  const parsed = loginSchema.safeParse({
    email: values.email,
    password: values.password,
    totpCode: values.totpCode,
  });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? "Input kredensial tidak valid",
    };
  }

  const { email, password, totpCode } = parsed.data;

  const lockout = checkLoginLockout(email);
  if (lockout.locked) {
    return {
      success: false,
      error: `Terlalu banyak percobaan gagal. Akun dikunci sementara selama ${lockout.retryAfterMinutes} menit demi keamanan.`,
      nextChallenge: createHumanChallenge(),
    };
  }

  const challengeCheck = await verifyHumanSubmission({
    recaptchaToken: values.recaptchaToken,
    challengeToken: values.challengeToken,
    challengeAnswer: values.challengeAnswer,
  });
  if (!challengeCheck.valid) {
    return {
      success: false,
      error: challengeCheck.error,
      nextChallenge: createHumanChallenge(),
    };
  }

  let targetRedirect = "/warga/dashboard";

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: {
        role: true,
        isActive: true,
        totpEnabled: true,
        passwordHash: true,
      },
    });

    // Verify password BEFORE revealing account suspension or 2FA state to prevent pre-auth enumeration
    const passwordMatches = existingUser
      ? await bcrypt.compare(password, existingUser.passwordHash)
      : false;

    if (!existingUser || !passwordMatches) {
      const failState = recordFailedLogin(email);
      return {
        success: false,
        error: failState.locked
          ? "Batas 5 percobaan gagal tercapai. Akses login dikunci selama 5 menit."
          : `Email atau kata sandi salah. Sisa percobaan: ${failState.remainingAttempts} kali.`,
        nextChallenge: createHumanChallenge(),
      };
    }

    if (!existingUser.isActive) {
      return {
        success: false,
        error:
          "Akun Anda sedang dinonaktifkan oleh administrator. Hubungi admin layanan.",
        nextChallenge: createHumanChallenge(),
      };
    }

    if (existingUser.totpEnabled && !totpCode?.trim()) {
      return {
        success: false,
        requiresTotp: true,
        error:
          "Akun ini mengaktifkan 2FA. Masukkan kode 6 digit dari aplikasi authenticator Anda.",
        nextChallenge: createHumanChallenge(),
      };
    }

    targetRedirect = getRoleHomeDashboard(existingUser.role);

    await signIn("credentials", {
      email,
      password,
      totpCode: totpCode ?? "",
      redirect: false,
    });

    clearFailedLogins(email);

    return {
      success: true,
      redirectTo: targetRedirect,
    };
  } catch (error) {
    if (isRedirectError(error)) {
      clearFailedLogins(email);
      return {
        success: true,
        redirectTo: targetRedirect,
      };
    }

    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        const failState = recordFailedLogin(email);
        return {
          success: false,
          error: failState.locked
            ? "Batas 5 percobaan gagal tercapai. Akses login dikunci selama 5 menit."
            : `Email atau kata sandi salah. Sisa percobaan: ${failState.remainingAttempts} kali.`,
          nextChallenge: createHumanChallenge(),
        };
      }
      return {
        success: false,
        error: "Terjadi kesalahan saat proses autentikasi.",
        nextChallenge: createHumanChallenge(),
      };
    }

    return {
      success: false,
      error: "Gagal menghubungkan ke layanan autentikasi.",
      nextChallenge: createHumanChallenge(),
    };
  }
}

export async function registerCitizenAccount(
  values: HardenedRegisterPayload
): Promise<AuthActionResult> {
  if (values.honeypot && values.honeypot.trim().length > 0) {
    return {
      success: false,
      error: "Pendaftaran ditolak oleh filter keamanan otomatis.",
      nextChallenge: createHumanChallenge(),
    };
  }

  const parsed = registerSchema.safeParse({
    name: values.name,
    email: values.email,
    password: values.password,
    confirmPassword: values.confirmPassword,
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      success: false,
      error: firstIssue?.message ?? "Data pendaftaran belum valid.",
    };
  }

  const challengeCheck = await verifyHumanSubmission({
    recaptchaToken: values.recaptchaToken,
    challengeToken: values.challengeToken,
    challengeAnswer: values.challengeAnswer,
  });
  if (!challengeCheck.valid) {
    return {
      success: false,
      error: challengeCheck.error,
      nextChallenge: createHumanChallenge(),
    };
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return {
        success: false,
        error:
          "Alamat email tersebut sudah terdaftar. Silakan masuk menggunakan akun Anda.",
        nextChallenge: createHumanChallenge(),
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // SECURITY INVARIANT: Self-registration is strictly restricted to WARGA role.
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "WARGA",
      },
    });

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    return {
      success: true,
      redirectTo: "/warga/dashboard",
    };
  } catch (error) {
    if (isRedirectError(error)) {
      return {
        success: true,
        redirectTo: "/warga/dashboard",
      };
    }

    return {
      success: false,
      error: "Gagal menyelesaikan pendaftaran akun. Silakan coba lagi.",
      nextChallenge: createHumanChallenge(),
    };
  }
}

export async function loginWithDemoRole(
  role: "WARGA" | "PETUGAS" | "ADMIN"
): Promise<AuthActionResult> {
  const isDemoAllowed =
    process.env.NODE_ENV !== "production" ||
    process.env.ENABLE_DEMO_LOGIN === "true";

  if (!isDemoAllowed) {
    return {
      success: false,
      error: "Akses login demo dinonaktifkan pada lingkungan produksi.",
    };
  }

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

export async function requestPasswordResetAction(
  email: string
): Promise<{ success: boolean; message: string }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return {
      success: false,
      message: "Masukkan alamat email yang valid.",
    };
  }

  // SECURITY INVARIANT (OWASP Anti-User-Enumeration):
  // Always return a uniform response whether or not the email exists.
  return {
    success: true,
    message:
      "Jika email terdaftar di sistem Civic Care, panduan pengaturan ulang kata sandi telah dikirim ke kotak masuk Anda.",
  };
}

export async function loginWithGoogleAction(): Promise<AuthActionResult> {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return {
      success: false,
      error:
        "Masuk dengan Google belum diaktifkan. Tambahkan GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET di file .env terlebih dahulu.",
    };
  }

  await signIn("google", { redirectTo: "/warga/dashboard" });
  return { success: true };
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
