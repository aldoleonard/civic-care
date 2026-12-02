"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { AuditEntityType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  createManagedUserSchema,
  updateUserRoleSchema,
  type CreateManagedUserInput,
  type UpdateUserRoleInput,
} from "@/lib/validations/user-admin";

export interface UserAdminActionResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function createManagedUserAction(
  input: CreateManagedUserInput
): Promise<UserAdminActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = createManagedUserSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data pengguna tidak valid.",
    };
  }

  const { name, email, phone, role, password } = parsed.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existing) {
    return {
      success: false,
      error: "Alamat email tersebut sudah terdaftar di Civic Care.",
    };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email,
          phone: phone ? phone : null,
          role,
          passwordHash,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.MASTER_DATA,
          actorId: admin.id,
          action: "USER_CREATED",
          previousState: null,
          newState: role,
          note: `Admin membuat akun baru untuk ${created.name} (${created.email}) dengan peran ${role}.`,
        },
      });
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/audit-logs");
    return {
      success: true,
      message: `Akun ${name} berhasil dibuat dengan peran ${role}.`,
    };
  } catch (err) {
    console.error("[createManagedUserAction] Failed:", err);
    return {
      success: false,
      error: "Terjadi kesalahan saat menyimpan akun baru.",
    };
  }
}

export async function updateUserRoleAction(
  input: UpdateUserRoleInput
): Promise<UserAdminActionResult> {
  const admin = await requireRole(["ADMIN"]);
  const parsed = updateUserRoleSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data perubahan peran tidak valid.",
    };
  }

  const { userId, role } = parsed.data;

  if (userId === admin.id && role !== Role.ADMIN) {
    return {
      success: false,
      error: "Anda tidak dapat menurunkan peran akun Admin yang sedang digunakan.",
    };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!target) {
    return {
      success: false,
      error: "Pengguna tidak ditemukan.",
    };
  }

  if (target.role === role) {
    return {
      success: true,
      message: "Peran pengguna tidak berubah.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: { role },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.MASTER_DATA,
          actorId: admin.id,
          action: "USER_ROLE_UPDATED",
          previousState: target.role,
          newState: role,
          note: `Admin mengubah peran ${target.name} (${target.email}) dari ${target.role} menjadi ${role}.`,
        },
      });
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/audit-logs");
    return {
      success: true,
      message: `Peran ${target.name} berhasil diperbarui.`,
    };
  } catch (err) {
    console.error("[updateUserRoleAction] Failed:", err);
    return {
      success: false,
      error: "Terjadi kesalahan saat memperbarui peran pengguna.",
    };
  }
}

export async function toggleUserActiveAction(
  userId: string,
  nextActive: boolean
): Promise<UserAdminActionResult> {
  const admin = await requireRole(["ADMIN"]);

  if (userId === admin.id && !nextActive) {
    return {
      success: false,
      error: "Anda tidak dapat menonaktifkan akun Admin yang sedang digunakan.",
    };
  }

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, isActive: true },
  });

  if (!target) {
    return {
      success: false,
      error: "Pengguna tidak ditemukan.",
    };
  }

  if (target.isActive === nextActive) {
    return {
      success: true,
      message: "Status akun pengguna tidak berubah.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: target.id },
        data: { isActive: nextActive },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.MASTER_DATA,
          actorId: admin.id,
          action: nextActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
          previousState: target.isActive ? "ACTIVE" : "INACTIVE",
          newState: nextActive ? "ACTIVE" : "INACTIVE",
          note: `Admin ${nextActive ? "mengaktifkan kembali" : "menonaktifkan"} akun ${target.name} (${target.email}).`,
        },
      });
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/audit-logs");
    return {
      success: true,
      message: nextActive
        ? `Akun ${target.name} telah diaktifkan kembali.`
        : `Akun ${target.name} telah dinonaktifkan.`,
    };
  } catch (err) {
    console.error("[toggleUserActiveAction] Failed:", err);
    return {
      success: false,
      error: "Terjadi kesalahan saat mengubah status akun.",
    };
  }
}
