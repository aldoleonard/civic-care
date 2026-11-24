"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { AuditEntityType, PriorityLevel, ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { createReportSchema } from "@/lib/validations/report";
import {
  saveUploadedFile,
  removeUploadedFileSafe,
} from "@/lib/upload-service";
import { createNotificationsForRolesInTx } from "@/lib/notifications";

export interface CreateCitizenReportResult {
  success: boolean;
  reportId?: string;
  ticketNumber?: string;
  error?: string;
}

function generateTicketNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `CC-${y}${m}${d}-${suffix}`;
}

export async function createCitizenReportAction(
  formData: FormData
): Promise<CreateCitizenReportResult> {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const parsed = createReportSchema.safeParse({
    title: formData.get("title"),
    categoryId: formData.get("categoryId"),
    districtId: formData.get("districtId"),
    addressDetail: formData.get("addressDetail") ?? "",
    description: formData.get("description"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Data laporan tidak valid.",
    };
  }

  const rawFile = formData.get("evidenceImage");
  if (!(rawFile instanceof File)) {
    return {
      success: false,
      error: "Foto bukti lapangan wajib diunggah.",
    };
  }

  const [category, district] = await Promise.all([
    prisma.category.findFirst({
      where: { id: parsed.data.categoryId, isActive: true },
      select: { id: true, name: true },
    }),
    prisma.district.findFirst({
      where: { id: parsed.data.districtId, isActive: true },
      select: { id: true, name: true },
    }),
  ]);

  if (!category) {
    return {
      success: false,
      error: "Kategori penyakit tidak ditemukan atau sedang nonaktif.",
    };
  }

  if (!district) {
    return {
      success: false,
      error: "Kecamatan tidak ditemukan atau sedang nonaktif.",
    };
  }

  const uploadResult = await saveUploadedFile(rawFile, "reports");
  if (!uploadResult.success) {
    return {
      success: false,
      error: uploadResult.error,
    };
  }

  try {
    const ticketNumber = generateTicketNumber();

    const created = await prisma.$transaction(async (tx) => {
      const report = await tx.report.create({
        data: {
          ticketNumber,
          title: parsed.data.title,
          description: parsed.data.description,
          addressDetail: parsed.data.addressDetail ?? null,
          latitude: parsed.data.latitude,
          longitude: parsed.data.longitude,
          status: ReportStatus.SUBMITTED,
          priority: PriorityLevel.MEDIUM,
          evidenceImageUrl: uploadResult.url,
          reporterId: user.id,
          categoryId: category.id,
          districtId: district.id,
        },
        select: { id: true, ticketNumber: true },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: user.id,
          action: "TICKET_CREATED",
          previousState: null,
          newState: ReportStatus.SUBMITTED,
          note: `Laporan kasus baru dibuat oleh warga di ${district.name} (${category.name}).`,
        },
      });

      await createNotificationsForRolesInTx(
        tx,
        ["PETUGAS", "ADMIN"],
        {
          reportId: report.id,
          type: "REPORT_CREATED",
          title: `Laporan baru masuk: ${report.ticketNumber}`,
          message: `${parsed.data.title} (${category.name}, ${district.name}) menunggu verifikasi.`,
          href: `/petugas/laporan/${report.id}`,
        },
        user.id
      );

      return report;
    });

    revalidatePath("/warga/dashboard");
    revalidatePath("/petugas/queue");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/audit-logs");
    revalidatePath("/");

    return {
      success: true,
      reportId: created.id,
      ticketNumber: created.ticketNumber,
    };
  } catch {
    await removeUploadedFileSafe(uploadResult.filePath);
    return {
      success: false,
      error: "Terjadi kesalahan saat menyimpan laporan ke database.",
    };
  }
}
