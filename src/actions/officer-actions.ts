"use server";

import { revalidatePath } from "next/cache";
import { AuditEntityType, ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  assertValidTransition,
  canTransition,
  InvalidStateTransitionError,
} from "@/lib/ticket-fsm";
import { PRIORITY_LEVEL_CONFIG } from "@/lib/status-meta";
import {
  verifyReportSchema,
  rejectReportSchema,
  startProgressSchema,
  resolveReportSchema,
  type VerifyReportInput,
  type RejectReportInput,
  type StartProgressInput,
} from "@/lib/validations/officer";
import {
  saveUploadedFile,
  removeUploadedFileSafe,
} from "@/lib/upload-service";
import {
  createNotificationInTx,
  sendStatusEmailIfConfigured,
} from "@/lib/notifications";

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
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/");
}

function formatDateLabelID(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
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
      error: parsed.error.issues[0]?.message ?? "Data triase verifikasi tidak valid.",
    };
  }

  const { reportId, priority, targetDate, note } = parsed.data;
  const targetDateObj = new Date(targetDate);
  // Normalize date-only input to end of day WIB (23:59) so SLA checks are fair
  if (/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
    targetDateObj.setHours(23, 59, 0, 0);
  }

  const priorityLabel = PRIORITY_LEVEL_CONFIG[priority].label;
  const slaLabel = formatDateLabelID(targetDateObj);
  const triagePrefix = `[Prioritas: ${priorityLabel} (${priority}) | Target SLA: ${slaLabel}]`;
  const auditNote = note
    ? `${triagePrefix} ${note}`
    : `${triagePrefix} Laporan diverifikasi valid dan dijadwalkan untuk penanganan lapangan.`;

  try {
    const updatedReport = await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
          reporter: { select: { name: true, email: true } },
        },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      assertValidTransition(report.status, ReportStatus.VERIFIED);

      await tx.report.update({
        where: { id: report.id },
        data: {
          status: ReportStatus.VERIFIED,
          priority,
          targetDate: targetDateObj,
          verifiedAt: new Date(),
          assignedOfficerId: actor.id,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousState: report.status,
          newState: ReportStatus.VERIFIED,
          note: auditNote,
        },
      });

      await createNotificationInTx(tx, {
        userId: report.reporterId,
        reportId: report.id,
        type: "REPORT_VERIFIED",
        title: `Tiket ${report.ticketNumber} terverifikasi`,
        message: `Laporan Anda ditetapkan dengan prioritas ${priorityLabel} dan target selesai ${slaLabel}.`,
        href: `/warga/laporan/${report.id}`,
      });

      return report;
    });

    await sendStatusEmailIfConfigured({
      toEmail: updatedReport.reporter.email,
      recipientName: updatedReport.reporter.name,
      subject: `Tiket ${updatedReport.ticketNumber} Telah Diverifikasi`,
      headline: "Laporan Anda Telah Diverifikasi",
      body: `Laporan "${updatedReport.title}" dinyatakan valid dengan prioritas ${priorityLabel} dan target penyelesaian SLA ${slaLabel}.`,
      ticketNumber: updatedReport.ticketNumber,
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: `Proyek diverifikasi dengan prioritas ${priorityLabel} dan target SLA ${slaLabel}.`,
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
    const rejectedReport = await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
          reporter: { select: { name: true, email: true } },
        },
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
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousState: report.status,
          newState: ReportStatus.REJECTED,
          note: rejectionReason,
        },
      });

      await createNotificationInTx(tx, {
        userId: report.reporterId,
        reportId: report.id,
        type: "REPORT_REJECTED",
        title: `Tiket ${report.ticketNumber} ditolak`,
        message: `Alasan petugas: ${rejectionReason}`,
        href: `/warga/laporan/${report.id}`,
      });

      return report;
    });

    await sendStatusEmailIfConfigured({
      toEmail: rejectedReport.reporter.email,
      recipientName: rejectedReport.reporter.name,
      subject: `Pembaruan Status Tiket ${rejectedReport.ticketNumber}`,
      headline: "Laporan Tidak Dapat Diproses",
      body: `Laporan "${rejectedReport.title}" ditutup pada tahap verifikasi dengan catatan: ${rejectionReason}`,
      ticketNumber: rejectedReport.ticketNumber,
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
    note ?? "Tim petugas surveilans sedang menuju lokasi dan melakukan penanganan.";

  try {
    const startedReport = await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
          reporter: { select: { name: true, email: true } },
        },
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
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousState: report.status,
          newState: ReportStatus.IN_PROGRESS,
          note: auditNote,
        },
      });

      await createNotificationInTx(tx, {
        userId: report.reporterId,
        reportId: report.id,
        type: "REPORT_IN_PROGRESS",
        title: `Tiket ${report.ticketNumber} sedang ditangani`,
        message: auditNote,
        href: `/warga/laporan/${report.id}`,
      });

      return report;
    });

    await sendStatusEmailIfConfigured({
      toEmail: startedReport.reporter.email,
      recipientName: startedReport.reporter.name,
      subject: `Petugas Menangani Tiket ${startedReport.ticketNumber}`,
      headline: "Penanganan Lapangan Dimulai",
      body: `Tim petugas mulai menangani laporan "${startedReport.title}". Catatan: ${auditNote}`,
      ticketNumber: startedReport.ticketNumber,
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Status proyek diperbarui menjadi Sedang Ditangani.",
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
        parsed.error.issues[0]?.message ??
        "Catatan penanganan wajib diisi minimal 15 karakter",
    };
  }

  const { reportId, resolutionNote } = parsed.data;

  if (!(rawFile instanceof File)) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      error: "Foto bukti penanganan wajib diunggah.",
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

  // Upload & validate proof photo before DB transaction
  const uploadResult = await saveUploadedFile(rawFile, "resolutions");
  if (!uploadResult.success) {
    return {
      success: false,
      code: "UPLOAD_ERROR",
      error: uploadResult.error,
    };
  }

  try {
    const resolvedReport = await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
          reporter: { select: { name: true, email: true } },
        },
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
          entityType: AuditEntityType.REPORT,
          reportId: report.id,
          actorId: actor.id,
          action: "STATUS_TRANSITION",
          previousState: report.status,
          newState: ReportStatus.RESOLVED,
          note: resolutionNote,
        },
      });

      await createNotificationInTx(tx, {
        userId: report.reporterId,
        reportId: report.id,
        type: "REPORT_RESOLVED",
        title: `Tiket ${report.ticketNumber} selesai ditangani`,
        message: `Foto bukti perbaikan sudah tersedia. Anda dapat memberikan penilaian kepuasan di halaman detail tiket.`,
        href: `/warga/laporan/${report.id}`,
      });

      return report;
    });

    await sendStatusEmailIfConfigured({
      toEmail: resolvedReport.reporter.email,
      recipientName: resolvedReport.reporter.name,
      subject: `Tiket ${resolvedReport.ticketNumber} Selesai Ditangani`,
      headline: "Laporan Anda Telah Selesai Ditangani",
      body: `Penanganan untuk "${resolvedReport.title}" telah selesai bersama bukti dokumentasi lapangan. Catatan petugas: ${resolutionNote}`,
      ticketNumber: resolvedReport.ticketNumber,
    });

    revalidateTicketPaths(reportId);
    return {
      success: true,
      message: "Proyek berhasil diselesaikan beserta bukti dokumentasi lapangan.",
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
