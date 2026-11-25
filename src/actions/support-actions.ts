"use server";

import { revalidatePath } from "next/cache";
import { ReportStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  createNotificationInTx,
  createNotificationsForRolesInTx,
} from "@/lib/notifications";

export interface ToggleSupportResult {
  success: boolean;
  supported?: boolean;
  supportCount?: number;
  error?: string;
}

export async function toggleReportSupportAction(
  reportId: string
): Promise<ToggleSupportResult> {
  const user = await requireRole(["WARGA", "ADMIN"]);

  if (!reportId || typeof reportId !== "string") {
    return { success: false, error: "ID laporan tidak valid." };
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({
        where: { id: reportId },
        select: {
          id: true,
          ticketNumber: true,
          title: true,
          status: true,
          reporterId: true,
        },
      });

      if (!report) {
        throw new Error("NOT_FOUND");
      }

      if (
        report.status === ReportStatus.RESOLVED ||
        report.status === ReportStatus.REJECTED
      ) {
        throw new Error("TERMINAL");
      }

      const existing = await tx.reportSupport.findUnique({
        where: {
          reportId_userId: {
            reportId: report.id,
            userId: user.id,
          },
        },
        select: { id: true },
      });

      let supported: boolean;
      if (existing) {
        await tx.reportSupport.delete({ where: { id: existing.id } });
        supported = false;
      } else {
        await tx.reportSupport.create({
          data: {
            reportId: report.id,
            userId: user.id,
          },
        });
        supported = true;
      }

      const supportCount = await tx.reportSupport.count({
        where: { reportId: report.id },
      });

      if (supported) {
        // Prevent toggle-spam notification flooding within a 10-minute cooldown window per report
        const recentNotif = await tx.notification.findFirst({
          where: {
            reportId: report.id,
            type: "REPORT_SUPPORTED",
            createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) },
          },
          select: { id: true },
        });

        if (!recentNotif) {
          if (report.reporterId !== user.id) {
            await createNotificationInTx(tx, {
              userId: report.reporterId,
              reportId: report.id,
              type: "REPORT_SUPPORTED",
              title: "Warga lain ikut mendukung laporan Anda",
              message: `Tiket ${report.ticketNumber} (${report.title}) kini didukung ${supportCount} warga terdampak.`,
              href: `/warga/laporan/${report.id}`,
            });
          }

          await createNotificationsForRolesInTx(
            tx,
            ["PETUGAS", "ADMIN"],
            {
              reportId: report.id,
              type: "REPORT_SUPPORTED",
              title: `Dukungan warga bertambah: ${report.ticketNumber}`,
              message: `${report.title} kini didukung ${supportCount} warga terdampak.`,
              href: `/petugas/laporan/${report.id}`,
            },
            user.id
          );
        }
      }

      return { supported, supportCount };
    });

    revalidatePath("/warga/dashboard");
    revalidatePath("/petugas/queue");
    revalidatePath("/admin/dashboard");

    return {
      success: true,
      supported: outcome.supported,
      supportCount: outcome.supportCount,
    };
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return { success: false, error: "Laporan tidak ditemukan." };
    }
    if (err instanceof Error && err.message === "TERMINAL") {
      return {
        success: false,
        error: "Laporan ini sudah ditutup sehingga tidak dapat didukung lagi.",
      };
    }
    return { success: false, error: "Gagal memperbarui dukungan warga." };
  }
}
