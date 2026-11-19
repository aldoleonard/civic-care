"use server";

import { revalidatePath } from "next/cache";
import { ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  assertValidTransition,
  canTransition,
  InvalidStateTransitionError,
} from "@/lib/ticket-fsm";
import {
  verifyReportSchema,
  rejectReportSchema,
  startProgressSchema,
  resolveReportSchema,
  type VerifyReportInput,
  type RejectReportInput,
  type StartProgressInput,
} from "@/lib/validations/officer";
import { saveUploadedFile, removeUploadedFileSafe } from "@/lib/upload";

export interface OfficerActionResult {
  success: boolean;
  message?: string;
  error?: string;
  code?: string;
}

function revalidateTicketPaths(reportId: string): void {
  revalidatePath("/petugas/queue");
  revalidatePath(`/petugas/laporan/${reportId}`);
  revalidatePath("/warga/dashboard");
  revalidatePath(`/warga/laporan/${reportId}`);
  revalidatePath(`/reports/${reportId}`);
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/");
}

export async function verifyReportAction(
  values: VerifyReportInput
): Promise<OfficerActionResult> {
  const actor = await requireRole(["PETUGAS", "ADMIN"]);

  const parsed = verifyReportSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error: parsed.error.issues[0]?.message ?? "Data verifikasi tidak valid.",
    };
  }

  const { reportId, note } = parsed.data;
  const auditNote =
    note ?? "Laporan diverifikasi valid oleh petugas lapangan.";

  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: { id: true, status: true },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      assertValidTransition(report.status, ReportStatus.VERIFIED);

      await tx.report.update({
        where: { id: report.id },
        data: {
          status: ReportStatus.VERIFIED,
          verifiedAt: new Date(),
          assignedOfficerId: actor.id,
        },
      });

      await tx.auditLog.create({
        data: {
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousStatus: report.status,
          newStatus: ReportStatus.VERIFIED,
          note: auditNote,
        },
      });
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Laporan berhasil diverifikasi dan siap ditangani.",
    };
  } catch (error) {
    if (error instanceof InvalidStateTransitionError) {
      return {
        success: false,
        code: error.code,
        error: error.message,
      };
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return {
        success: false,
        code: "NOT_FOUND",
        error: "Tiket laporan tidak ditemukan.",
      };
    }
    return {
      success: false,
      code: "INTERNAL_ERROR",
      error: "Terjadi kesalahan saat memverifikasi laporan.",
    };
  }
}

export async function rejectReportAction(
  values: RejectReportInput
): Promise<OfficerActionResult> {
  const actor = await requireRole(["PETUGAS", "ADMIN"]);

  const parsed = rejectReportSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error: parsed.error.issues[0]?.message ?? "Alasan penolakan tidak valid.",
    };
  }

  const { reportId, rejectionReason } = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: { id: true, status: true },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      assertValidTransition(report.status, ReportStatus.REJECTED);

      await tx.report.update({
        where: { id: report.id },
        data: {
          status: ReportStatus.REJECTED,
          rejectedAt: new Date(),
          rejectionReason,
          assignedOfficerId: actor.id,
        },
      });

      await tx.auditLog.create({
        data: {
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousStatus: report.status,
          newStatus: ReportStatus.REJECTED,
          note: rejectionReason,
        },
      });
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Laporan telah ditolak dan ditutup secara permanen.",
    };
  } catch (error) {
    if (error instanceof InvalidStateTransitionError) {
      return {
        success: false,
        code: error.code,
        error: error.message,
      };
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return {
        success: false,
        code: "NOT_FOUND",
        error: "Tiket laporan tidak ditemukan.",
      };
    }
    return {
      success: false,
      code: "INTERNAL_ERROR",
      error: "Terjadi kesalahan saat menolak laporan.",
    };
  }
}

export async function startProgressReportAction(
  values: StartProgressInput
): Promise<OfficerActionResult> {
  const actor = await requireRole(["PETUGAS", "ADMIN"]);

  const parsed = startProgressSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error:
        parsed.error.issues[0]?.message ?? "Data mulai penanganan tidak valid.",
    };
  }

  const { reportId, note } = parsed.data;
  const auditNote =
    note ?? "Petugas sedang menuju lokasi dan melakukan penanganan.";

  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: { id: true, status: true },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      assertValidTransition(report.status, ReportStatus.IN_PROGRESS);

      await tx.report.update({
        where: { id: report.id },
        data: {
          status: ReportStatus.IN_PROGRESS,
          inProgressAt: new Date(),
          assignedOfficerId: actor.id,
        },
      });

      await tx.auditLog.create({
        data: {
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousStatus: report.status,
          newStatus: ReportStatus.IN_PROGRESS,
          note: auditNote,
        },
      });
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Status laporan diperbarui menjadi Sedang Ditangani.",
    };
  } catch (error) {
    if (error instanceof InvalidStateTransitionError) {
      return {
        success: false,
        code: error.code,
        error: error.message,
      };
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return {
        success: false,
        code: "NOT_FOUND",
        error: "Tiket laporan tidak ditemukan.",
      };
    }
    return {
      success: false,
      code: "INTERNAL_ERROR",
      error: "Terjadi kesalahan saat memulai penanganan laporan.",
    };
  }
}

export async function resolveReportAction(
  formData: FormData
): Promise<OfficerActionResult> {
  const actor = await requireRole(["PETUGAS", "ADMIN"]);

  const rawReportId = formData.get("reportId");
  const rawResolutionNote = formData.get("resolutionNote");
  const rawFile = formData.get("resolutionImage");

  const parsed = resolveReportSchema.safeParse({
    reportId: typeof rawReportId === "string" ? rawReportId : "",
    resolutionNote:
      typeof rawResolutionNote === "string" ? rawResolutionNote : "",
  });

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error:
        parsed.error.issues[0]?.message ?? "Catatan penyelesaian tidak valid.",
    };
  }

  const { reportId, resolutionNote } = parsed.data;

  if (!(rawFile instanceof File)) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error: "Foto bukti penyelesaian wajib diunggah.",
    };
  }

  // Pre-check current status before writing file to disk
  const currentReport = await prisma.report.findUnique({
    where: { id: reportId },
    select: { id: true, status: true },
  });

  if (!currentReport) {
    return {
      success: false,
      code: "NOT_FOUND",
      error: "Tiket laporan tidak ditemukan.",
    };
  }

  if (!canTransition(currentReport.status, ReportStatus.RESOLVED)) {
    try {
      assertValidTransition(currentReport.status, ReportStatus.RESOLVED);
    } catch (err) {
      if (err instanceof InvalidStateTransitionError) {
        return {
          success: false,
          code: err.code,
          error: err.message,
        };
      }
    }
  }

  // Upload & strictly validate resolution image before touching DB
  const uploadResult = await saveUploadedFile(rawFile, "resolutions");
  if (!uploadResult.success) {
    return {
      success: false,
      code: "UPLOAD_ERROR",
      error: uploadResult.error,
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: { id: true, status: true },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      assertValidTransition(report.status, ReportStatus.RESOLVED);

      await tx.report.update({
        where: { id: report.id },
        data: {
          status: ReportStatus.RESOLVED,
          resolvedAt: new Date(),
          resolutionImageUrl: uploadResult.url,
          resolutionNote,
          assignedOfficerId: actor.id,
        },
      });

      await tx.auditLog.create({
        data: {
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousStatus: report.status,
          newStatus: ReportStatus.RESOLVED,
          note: resolutionNote,
        },
      });
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Laporan berhasil diselesaikan dengan bukti dokumentasi.",
    };
  } catch (error) {
    await removeUploadedFileSafe(uploadResult.filePath);

    if (error instanceof InvalidStateTransitionError) {
      return {
        success: false,
        code: error.code,
        error: error.message,
      };
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return {
        success: false,
        code: "NOT_FOUND",
        error: "Tiket laporan tidak ditemukan.",
      };
    }
    return {
      success: false,
      code: "INTERNAL_ERROR",
      error: "Terjadi kesalahan saat menyelesaikan laporan.",
    };
  }
}
