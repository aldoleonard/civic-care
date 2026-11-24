"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { AuditEntityType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(80, "Nama lengkap maksimal 80 karakter."),
  phone: z
    .string()
    .trim()
    .max(24, "Nomor HP maksimal 24 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Masukkan kata sandi saat ini."),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter.")
      .max(100, "Kata sandi baru maksimal 100 karakter.")
      .regex(/[A-Za-z]/, "Kata sandi harus mengandung huruf.")
      .regex(/[0-9]/, "Kata sandi harus mengandung angka."),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi baru."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Konfirmasi kata sandi baru tidak cocok.",
    path: ["confirmPassword"],
  });

export interface ProfileActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function updateOwnProfileAction(values: {
  name: string;
  phone?: string;
}): Promise<ProfileActionResult> {
  const user = await requireAuth();
  const parsed = updateProfileSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          name: parsed.data.name,
          phone: parsed.data.phone,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.MASTER_DATA,
          actorId: user.id,
          action: "PROFILE_UPDATED",
          previousState: user.name,
          newState: parsed.data.name,
          note: `Pengguna memperbarui informasi profil akun (${user.email}).`,
        },
      });
    });

    revalidatePath("/settings/profile");
    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Informasi profil berhasil diperbarui.",
    };
  } catch {
    return { success: false, error: "Gagal memperbarui profil akun." };
  }
}

export async function changeOwnPasswordAction(values: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ProfileActionResult> {
  const user = await requireAuth();
  const parsed = changePasswordSchema.safeParse(values);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Isian kata sandi tidak valid.",
    };
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { id: true, email: true, passwordHash: true },
    });

    if (!dbUser) {
      return { success: false, error: "Akun tidak ditemukan." };
    }

    const currentMatches = await bcrypt.compare(
      parsed.data.currentPassword,
      dbUser.passwordHash
    );
    if (!currentMatches) {
      return { success: false, error: "Kata sandi saat ini tidak sesuai." };
    }

    const sameAsOld = await bcrypt.compare(
      parsed.data.newPassword,
      dbUser.passwordHash
    );
    if (sameAsOld) {
      return {
        success: false,
        error: "Kata sandi baru harus berbeda dari kata sandi saat ini.",
      };
    }

    const nextHash = await bcrypt.hash(parsed.data.newPassword, 12);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash: nextHash },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.MASTER_DATA,
          actorId: user.id,
          action: "PASSWORD_CHANGED",
          previousState: "ACTIVE",
          newState: "PASSWORD_ROTATED",
          note: `Pengguna mengganti kata sandi akun (${dbUser.email}).`,
        },
      });
    });

    revalidatePath("/admin/audit-logs");

    return {
      success: true,
      message: "Kata sandi berhasil diperbarui.",
    };
  } catch {
    return { success: false, error: "Gagal memperbarui kata sandi." };
  }
}
