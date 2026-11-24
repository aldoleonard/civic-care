"use server";

import { revalidatePath } from "next/cache";
import { ReportStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { createNotificationInTx } from "@/lib/notifications";

const feedbackSchema = z.object({
  reportId: z.string().min(1, "ID laporan tidak valid."),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Pilih nilai antara 1 hingga 5 bintang.")
    .max(5, "Pilih nilai antara 1 hingga 5 bintang."),
  comment: z
    .string()
    .trim()
    .max(500, "Ulasan maksimal 500 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export interface SubmitFeedbackResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function submitReportFeedbackAction(values: {
  reportId: string;
  rating: number;
  comment?: string;
}): Promise<SubmitFeedbackResult> {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const parsed = feedbackSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Isian penilaian tidak valid.",
    };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: parsed.data.reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
          assignedOfficerId: true,
        },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      if (user.role === "WARGA" && report.reporterId !== user.id) {
        throw new Error("FORBIDDEN");
      }

      if (report.status !== ReportStatus.RESOLVED) {
        throw new Error("NOT_RESOLVED");
      }

      await tx.reportFeedback.upsert({
        where: { reportId: report.id },
        create: {
          reportId: report.id,
          userId: user.id,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
        update: {
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        },
      });

      if (report.assignedOfficerId && report.assignedOfficerId !== user.id) {
        await createNotificationInTx(tx, {
          userId: report.assignedOfficerId,
          reportId: report.id,
          type: "FEEDBACK_RECEIVED",
          title: `Penilaian ${parsed.data.rating}/5 dari warga`,
          message: `Pelapor memberikan penilaian ${parsed.data.rating} bintang untuk penanganan tiket ${report.ticketNumber}.`,
          href: `/petugas/laporan/${report.id}`,
        });
      }
    });

    revalidatePath(`/warga/laporan/${parsed.data.reportId}`);
    revalidatePath(`/petugas/laporan/${parsed.data.reportId}`);
    revalidatePath("/admin/dashboard");

    return {
      success: true,
      message: "Terima kasih, penilaian kepuasan Anda berhasil disimpan.",
    };
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return { success: false, error: "Laporan tidak ditemukan." };
    }
    if (err instanceof Error && err.message === "FORBIDDEN") {
      return {
        success: false,
        error: "Anda hanya dapat menilai laporan milik Anda sendiri.",
      };
    }
    if (err instanceof Error && err.message === "NOT_RESOLVED") {
      return {
        success: false,
        error: "Penilaian hanya tersedia setelah laporan selesai ditangani.",
      };
    }
    return { success: false, error: "Gagal menyimpan penilaian kepuasan." };
  }
}
