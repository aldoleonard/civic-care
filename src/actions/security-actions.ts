"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { AuditEntityType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  buildTotpUri,
  generateTotpSecret,
  verifyTotpToken,
} from "@/lib/totp";

export interface TotpSetupResult {
  success: boolean;
  secret?: string;
  uri?: string;
  error?: string;
}

export interface SecurityActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function beginTotpSetupAction(): Promise<TotpSetupResult> {
  const user = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);

  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { totpEnabled: true },
  });

  if (existing?.totpEnabled) {
    return {
      success: false,
      error:
        "Autentikasi dua faktor (2FA) sudah aktif. Nonaktifkan 2FA terlebih dahulu dengan kata sandi Anda sebelum mengatur ulang.",
    };
  }

  const secret = generateTotpSecret();
  await prisma.user.update({
    where: { id: user.id },
    data: { totpSecret: secret, totpEnabled: false },
  });

  return {
    success: true,
    secret,
    uri: buildTotpUri({ email: user.email, secret }),
  };
}

export async function confirmTotpEnableAction(
  code: string
): Promise<SecurityActionResult> {
  const user = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, totpSecret: true },
  });

  if (!dbUser?.totpSecret) {
    return {
      success: false,
      error: "Mulai penyiapan 2FA terlebih dahulu sebelum memverifikasi kode.",
    };
  }

  if (!verifyTotpToken(dbUser.totpSecret, code)) {
    return {
      success: false,
      error:
        "Kode 6 digit tidak cocok. Pastikan waktu perangkat sinkron dan coba lagi.",
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { totpEnabled: true },
    });

    await tx.auditLog.create({
      data: {
        entityType: AuditEntityType.MASTER_DATA,
        actorId: user.id,
        action: "TOTP_ENABLED",
        previousState: "2FA_OFF",
        newState: "2FA_ON",
        note: `Pengguna mengaktifkan autentikasi dua faktor (TOTP) pada akun ${user.email}.`,
      },
    });
  });

  revalidatePath("/settings/security");
  return {
    success: true,
    message: "Autentikasi dua faktor (2FA) berhasil diaktifkan.",
  };
}

export async function disableTotpAction(
  currentPassword: string
): Promise<SecurityActionResult> {
  const user = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);

  if (!currentPassword.trim()) {
    return {
      success: false,
      error: "Masukkan kata sandi saat ini untuk menonaktifkan 2FA.",
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, passwordHash: true, totpEnabled: true },
  });

  if (!dbUser) {
    return { success: false, error: "Akun tidak ditemukan." };
  }

  const valid = await bcrypt.compare(currentPassword, dbUser.passwordHash);
  if (!valid) {
    return {
      success: false,
      error: "Kata sandi saat ini tidak cocok.",
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { totpEnabled: false, totpSecret: null },
    });

    await tx.auditLog.create({
      data: {
        entityType: AuditEntityType.MASTER_DATA,
        actorId: user.id,
        action: "TOTP_DISABLED",
        previousState: "2FA_ON",
        newState: "2FA_OFF",
        note: `Pengguna menonaktifkan autentikasi dua faktor (TOTP) pada akun ${user.email}.`,
      },
    });
  });

  revalidatePath("/settings/security");
  return {
    success: true,
    message: "Autentikasi dua faktor (2FA) telah dinonaktifkan.",
  };
}
