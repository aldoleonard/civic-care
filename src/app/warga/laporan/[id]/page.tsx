import * as React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import { ArrowLeft, MapPin, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  CATEGORY_DOMAIN_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  REPORT_STATUS_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StateMachineStepper } from "@/components/reports/state-machine-stepper";
import { BeforeAfterPhotoComparator } from "@/components/reports/before-after-comparator";
import { AuditTrailTimeline } from "@/components/reports/audit-trail-timeline";
import { ReportDetailMap } from "@/components/maps/report-detail-map";
import { ReportFeedbackCard } from "@/components/warga/report-feedback-card";
import { CopyTicketButton } from "@/components/reports/copy-ticket-button";

export const metadata: Metadata = {
  title: "Detail Laporan",
  description:
    "Pelacakan status, prioritas, SLA, bukti penanganan, dan lini masa audit laporan warga Kabupaten Cirebon.",
};

const PRIORITY_DOT_COLORS: Record<PriorityLevel, string> = {
  CRITICAL: "#DC2626",
  HIGH: "#D97706",
  MEDIUM: "#1B614B",
  LOW: "#64748B",
};

const DOMAIN_DOT_COLORS: Record<CategoryDomain, string> = {
  INFRASTRUCTURE: "#C48329",
  HEALTH_SANITATION: "#1B614B",
};

interface CitizenReportDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

function formatShortDateID(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

function getSlaSummary(
  targetDate: Date | null,
  status: ReportStatus,
  resolvedAt: Date | null
): { label: string; toneClass: string } {
  if (!targetDate) {
    return { label: "Menunggu verifikasi", toneClass: "text-[#6B7671]" };
  }
  const dateLabel = formatShortDateID(targetDate);
  if (status === "RESOLVED" && resolvedAt) {
    const onTime = resolvedAt.getTime() <= targetDate.getTime();
    return {
      label: `${onTime ? "Tepat SLA" : "Lewat SLA"} (${dateLabel})`,
      toneClass: onTime
        ? "font-semibold text-[#1B614B]"
        : "font-semibold text-[#B45309]",
    };
  }
  if (status === "REJECTED") {
    return { label: dateLabel, toneClass: "text-[#6B7671]" };
  }
  const diffHours = (targetDate.getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours < 0) {
    return {
      label: `Melewati tenggat (${dateLabel})`,
      toneClass: "font-semibold text-[#B91C1C]",
    };
  }
  if (diffHours <= 24) {
    return {
      label: `Tenggat dekat (${dateLabel})`,
      toneClass: "font-semibold text-[#B45309]",
    };
  }
  return { label: dateLabel, toneClass: "font-semibold text-[#18201D]" };
}

export default async function CitizenReportDetailPage({
  params,
}: CitizenReportDetailPageProps) {
  const user = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);
  const { id } = await params;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { name: true, domain: true } },
      district: { select: { name: true, code: true } },
      reporter: { select: { name: true } },
      assignedOfficer: { select: { name: true } },
      feedback: { select: { rating: true, comment: true } },
      _count: { select: { supports: true } },
      auditLogs: {
        orderBy: { createdAt: "asc" },
        include: {
          actor: { select: { name: true, role: true } },
        },
      },
    },
  });

  if (!report) {
    notFound();
  }

  // SECURITY INVARIANT (Anti-IDOR): WARGA may only view their own submitted report.
  if (user.role === "WARGA" && report.reporterId !== user.id) {
    redirect("/unauthorized");
  }

  const statusCfg = REPORT_STATUS_CONFIG[report.status];
  const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
  const domainCfg = CATEGORY_DOMAIN_CONFIG[report.category.domain];
  const domainDot = DOMAIN_DOT_COLORS[report.category.domain];
  const priorityDot = PRIORITY_DOT_COLORS[report.priority];
  const slaSummary = getSlaSummary(
    report.targetDate,
    report.status,
    report.resolvedAt
  );

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Ringkasan Warga", href: "/warga/dashboard" },
        { label: report.ticketNumber, mono: true },
      ]}
    >
      <div className="space-y-10">
        {/* Editorial Ticket Header + 4-Step Progress Stepper */}
        <div className="space-y-6">
          <div className="space-y-3">
            <Link
              href="/warga/dashboard"
              className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Ringkasan Laporan</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1">
                <span className="font-mono font-bold tabular-nums text-[#14362B]">
                  {report.ticketNumber}
                </span>
                <CopyTicketButton ticketNumber={report.ticketNumber} />
              </span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: statusCfg.hex }}
                />
                <span>{statusCfg.label}</span>
              </span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: priorityDot }}
                />
                <span>Prioritas {priorityCfg.label}</span>
              </span>
            </div>

            <h1 className="max-w-[38ch] font-display text-3xl font-bold leading-[1.2] tracking-[-0.02em] text-[#18201D] sm:text-4xl">
              {report.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#4A5550]">
              <span className="inline-flex items-center gap-2 font-medium text-[#18201D]">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: domainDot }}
                />
                <span>{domainCfg.label}</span>
              </span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span>{report.category.name}</span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span>{report.district.name}</span>
              <span aria-hidden="true" className="text-[#9AA8A1]">
                ·
              </span>
              <span className="tabular-nums">
                Dikirim {formatDateTimeWIB(report.createdAt)}
              </span>
            </div>
          </div>

          <StateMachineStepper
            status={report.status}
            createdAt={report.createdAt}
            verifiedAt={report.verifiedAt}
            inProgressAt={report.inProgressAt}
            resolvedAt={report.resolvedAt}
            rejectedAt={report.rejectedAt}
            rejectionReason={report.rejectionReason}
          />

          {report.status === "REJECTED" && report.rejectionReason && (
            <div className="border-l-2 border-[#DC2626] bg-[#FEF2F2]/70 px-4 py-3.5 text-sm">
              <p className="flex items-center gap-2 font-semibold text-[#991B1B]">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Catatan Penolakan Petugas</span>
              </p>
              <p className="mt-1 max-w-none leading-[1.6] text-[#7F1D1D]">
                {report.rejectionReason}
              </p>
            </div>
          )}
        </div>

        {/* Main Split Layout: Evidence, Description & Timeline + Sticky Summary & Map */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  {report.status === "RESOLVED"
                    ? "Dokumentasi Sebelum & Sesudah Penanganan"
                    : "Foto Bukti Laporan"}
                </h2>
                <p className="mt-1 text-sm text-[#4A5550]">
                  {report.status === "RESOLVED"
                    ? "Perbandingan kondisi awal laporan Anda dengan hasil penanganan petugas lapangan."
                    : "Foto lapangan yang Anda lampirkan saat mengirim laporan."}
                </p>
              </div>

              <BeforeAfterPhotoComparator
                status={report.status}
                title={report.title}
                evidenceImageUrl={report.evidenceImageUrl}
                resolutionImageUrl={report.resolutionImageUrl}
                reporterName={report.reporter.name}
                officerName={report.assignedOfficer?.name}
                createdAt={report.createdAt}
                resolvedAt={report.resolvedAt}
                resolutionNote={report.resolutionNote}
              />
            </section>

            <section className="space-y-4 border-t border-[#DCE4DF] pt-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                Deskripsi &amp; Patokan Lokasi
              </h2>

              <p className="max-w-[65ch] whitespace-pre-line text-base leading-[1.7] text-[#2B3531]">
                {report.description}
              </p>

              {report.addressDetail && (
                <div className="flex items-start gap-3 border-l-2 border-[#1B614B] bg-[#F4F7F5] px-4 py-3 text-sm text-[#18201D]">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#1B614B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-[#14362B]">
                      Patokan Alamat
                    </p>
                    <p className="mt-0.5 text-[#4A5550]">
                      {report.addressDetail}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-5 border-t border-[#DCE4DF] pt-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Riwayat Penanganan
                </h2>
                <p className="mt-1 text-sm text-[#4A5550]">
                  Catatan kronologis resmi setiap pembaruan status oleh petugas
                  Pemerintah Kabupaten Cirebon.
                </p>
              </div>
              <AuditTrailTimeline logs={report.auditLogs} />
            </section>
          </div>

          {/* Sticky Right Summary & Map Cards */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <div className="squircle-lg border border-[#DCE4DF] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#18201D]">
                Ringkasan Status &amp; SLA
              </h2>

              <dl className="mt-4 divide-y divide-[#EEF2EF] text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Domain Layanan</dt>
                  <dd className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                      style={{ backgroundColor: domainDot }}
                    />
                    <span>{domainCfg.label}</span>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Prioritas</dt>
                  <dd className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                      style={{ backgroundColor: priorityDot }}
                    />
                    <span>{priorityCfg.label}</span>
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Target SLA</dt>
                  <dd className={`text-right tabular-nums ${slaSummary.toneClass}`}>
                    {slaSummary.label}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Wilayah</dt>
                  <dd className="text-right font-semibold text-[#18201D]">
                    {report.district.name}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Petugas Penanggung Jawab</dt>
                  <dd className="text-right font-semibold text-[#18201D]">
                    {report.assignedOfficer
                      ? formatShortName(report.assignedOfficer.name)
                      : "Menunggu penugasan"}
                  </dd>
                </div>

                {report._count.supports > 0 && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#4A5550]">Dukungan Warga</dt>
                    <dd className="text-right font-semibold tabular-nums text-[#1B614B]">
                      +{report._count.supports} warga terdampak
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {report.status === "RESOLVED" &&
              (user.role === "ADMIN" || report.reporterId === user.id) && (
                <ReportFeedbackCard
                  reportId={report.id}
                  initialFeedback={report.feedback}
                />
              )}

            <div className="squircle-lg border border-[#DCE4DF] bg-white p-6">
              <div className="mb-4">
                <h2 className="font-display text-lg font-bold text-[#18201D]">
                  Titik Lokasi Peta
                </h2>
                <p className="mt-0.5 text-sm text-[#4A5550]">
                  {report.district.name}, Kabupaten Cirebon
                </p>
              </div>
              <ReportDetailMap
                latitude={report.latitude}
                longitude={report.longitude}
                status={report.status}
                ticketNumber={report.ticketNumber}
                title={report.title}
              />
            </div>
          </aside>
        </div>
      </div>
    </DashboardShell>
  );
}
