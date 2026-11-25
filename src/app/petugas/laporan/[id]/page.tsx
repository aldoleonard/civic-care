import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import {
  ArrowLeft,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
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
import { OfficerActionPanel } from "@/components/petugas/officer-action-panel";
import { CopyTicketButton } from "@/components/reports/copy-ticket-button";

export const metadata: Metadata = {
  title: "Detail Laporan",
  description:
    "Halaman verifikasi bukti lapangan, penetapan prioritas dan SLA, serta penanganan laporan warga Kabupaten Cirebon.",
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

interface OfficerReportDetailPageProps {
  params: Promise<{ id: string }>;
}

function toWhatsAppUrl(phone: string, ticketNumber: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 9) return null;
  const intl = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
      ? digits
      : `62${digits}`;
  const text = encodeURIComponent(
    `Halo, saya petugas Civic Care Kabupaten Cirebon terkait laporan ${ticketNumber}. Mohon konfirmasi patokan alamat detail lokasi Anda.`
  );
  return `https://wa.me/${intl}?text=${text}`;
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

function getSlaStatusText(
  targetDate: Date | null,
  status: ReportStatus,
  resolvedAt: Date | null
): { label: string; toneClass: string } {
  if (!targetDate) {
    return { label: "Belum ditetapkan", toneClass: "text-[#6B7671]" };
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
      label: `Terlambat (${dateLabel})`,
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

export default async function OfficerReportDetailPage({
  params,
}: OfficerReportDetailPageProps) {
  const user = await requireRole(["PETUGAS", "ADMIN"]);
  const { id } = await params;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { name: true, slug: true, domain: true } },
      district: { select: { name: true, code: true } },
      reporter: { select: { name: true, email: true, phone: true } },
      assignedOfficer: { select: { name: true, email: true } },
      feedback: { select: { rating: true, comment: true, createdAt: true } },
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

  const statusCfg = REPORT_STATUS_CONFIG[report.status];
  const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
  const domainCfg = CATEGORY_DOMAIN_CONFIG[report.category.domain];
  const domainDot = DOMAIN_DOT_COLORS[report.category.domain];
  const priorityDot = PRIORITY_DOT_COLORS[report.priority];
  const slaSummary = getSlaStatusText(
    report.targetDate,
    report.status,
    report.resolvedAt
  );

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Antrean Laporan", href: "/petugas/queue" },
        { label: report.ticketNumber, mono: true },
      ]}
    >
      <div className="space-y-10">
        {/* Top Editorial Report Header + 4-Step Progress Rail */}
        <div className="space-y-6">
          <div className="space-y-3">
            <Link
              href="/petugas/queue"
              className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Antrean Laporan</span>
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

            <div className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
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
                Dilaporkan {formatDateTimeWIB(report.createdAt)}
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
        </div>

        {/* Main Split Layout: Sticky Action Sidebar (Right Desktop / First Mobile) + Open Editorial Inspection Details */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Sticky Action & Status Summary Sidebar */}
          <aside className="order-1 space-y-6 lg:sticky lg:top-24 lg:order-2 lg:col-span-4">
            <OfficerActionPanel
              reportId={report.id}
              ticketNumber={report.ticketNumber}
              currentStatus={report.status}
              currentPriority={report.priority}
            />

            {/* Smooth iOS Squircle Status & SLA Summary Card */}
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
                  <dt className="text-[#4A5550]">Tingkat Prioritas</dt>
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
                  <dd className={`tabular-nums ${slaSummary.toneClass}`}>
                    {slaSummary.label}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Laporan Masuk</dt>
                  <dd className="tabular-nums text-[#18201D]">
                    {formatDateTimeWIB(report.createdAt)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Diverifikasi</dt>
                  <dd className="tabular-nums text-[#18201D]">
                    {formatDateTimeWIB(report.verifiedAt)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Mulai Ditangani</dt>
                  <dd className="tabular-nums text-[#18201D]">
                    {formatDateTimeWIB(report.inProgressAt)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#4A5550]">Diselesaikan</dt>
                  <dd className="tabular-nums text-[#18201D]">
                    {formatDateTimeWIB(report.resolvedAt)}
                  </dd>
                </div>

                {report.rejectedAt && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="font-medium text-[#B91C1C]">Ditolak</dt>
                    <dd className="font-semibold tabular-nums text-[#B91C1C]">
                      {formatDateTimeWIB(report.rejectedAt)}
                    </dd>
                  </div>
                )}

                {report._count.supports > 0 && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-[#4A5550]">Dukungan Warga</dt>
                    <dd className="font-semibold tabular-nums text-[#1B614B]">
                      +{report._count.supports} warga terdampak
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>

          {/* Left 8 Cols Open Editorial Inspection Flow */}
          <div className="order-2 space-y-10 lg:order-1 lg:col-span-8">
            {/* Section 1: Field Evidence Photos */}
            <section className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  {report.status === "RESOLVED"
                    ? "Dokumentasi Sebelum & Sesudah"
                    : "Dokumentasi Bukti Lapangan"}
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  {report.status === "RESOLVED"
                    ? "Perbandingan kondisi awal warga dan foto hasil penanganan."
                    : "Foto kondisi lapangan sebagai dasar verifikasi petugas."}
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

            {report.feedback && (
              <section className="space-y-4 border-t border-[#DCE4DF] pt-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                    Penilaian Kepuasan Warga
                  </h2>
                  <span className="text-sm tabular-nums text-[#6B7671]">
                    Dikirim {formatDateTimeWIB(report.feedback.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={
                          star <= report.feedback!.rating
                            ? "h-5 w-5 fill-[#C48329] text-[#C48329]"
                            : "h-5 w-5 text-[#CBD5CE]"
                        }
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="flex items-center gap-2 text-base font-semibold text-[#14362B]">
                    <span className="tabular-nums">
                      {report.feedback.rating}/5
                    </span>
                    <span aria-hidden="true" className="text-[#9AA8A1]">
                      ·
                    </span>
                    <span>
                      {(
                        {
                          1: "Sangat Kurang",
                          2: "Kurang Memuaskan",
                          3: "Cukup Baik",
                          4: "Memuaskan",
                          5: "Sangat Memuaskan",
                        } as Record<number, string>
                      )[report.feedback.rating] ?? "Dinilai"}
                    </span>
                  </p>
                </div>

                {report.feedback.comment && (
                  <p className="max-w-none border-l-2 border-[#C48329] bg-[#FDF9F2] px-4 py-3 text-base leading-[1.6] text-[#2B3531]">
                    &ldquo;{report.feedback.comment}&rdquo;
                  </p>
                )}
              </section>
            )}

            {/* Section 2: Description, Address & Contacts */}
            <section className="space-y-6 border-t border-[#DCE4DF] pt-10">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                Detail Laporan &amp; Penanggung Jawab
              </h2>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#4A5550]">
                  Deskripsi Kondisi Lapangan
                </p>
                <p className="max-w-none whitespace-pre-line text-base leading-[1.65] text-[#18201D]">
                  {report.description}
                </p>
              </div>

              {report.addressDetail && (
                <div className="space-y-1.5 border-l-2 border-[#1B614B] pl-4">
                  <p className="text-sm font-semibold text-[#4A5550]">
                    Patokan Alamat Lokasi
                  </p>
                  <p className="flex items-start gap-2 text-base leading-[1.55] text-[#18201D]">
                    <MapPin
                      className="mt-1 h-4 w-4 shrink-0 text-[#1B614B]"
                      aria-hidden="true"
                    />
                    <span>{report.addressDetail}</span>
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 border-t border-[#EEF2EF] pt-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#4A5550]">
                    Pelapor (Warga)
                  </p>
                  <p className="text-base font-bold text-[#18201D]">
                    {formatShortName(report.reporter.name)}
                  </p>
                  <div className="space-y-1.5 text-sm text-[#4A5550]">
                    <p className="flex items-center gap-2">
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#6B7671]"
                        aria-hidden="true"
                      />
                      <a
                        href={`mailto:${report.reporter.email}`}
                        className="hover:text-[#1B614B] hover:underline"
                      >
                        {report.reporter.email}
                      </a>
                    </p>
                    {report.reporter.phone && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <p className="flex items-center gap-2 tabular-nums">
                          <Phone
                            className="h-4 w-4 shrink-0 text-[#6B7671]"
                            aria-hidden="true"
                          />
                          <span>{report.reporter.phone}</span>
                        </p>
                        {(() => {
                          const waHref = toWhatsAppUrl(
                            report.reporter.phone,
                            report.ticketNumber
                          );
                          if (!waHref) return null;
                          return (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="civic-link-underline-tight inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B] hover:text-[#144B3A]"
                            >
                              <MessageCircle
                                className="h-4 w-4 shrink-0"
                                aria-hidden="true"
                              />
                              <span>Hubungi via WhatsApp</span>
                            </a>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 sm:border-l sm:border-[#DCE4DF] sm:pl-6">
                  <p className="text-sm font-semibold text-[#4A5550]">
                    Petugas Penanggung Jawab
                  </p>
                  {report.assignedOfficer ? (
                    <>
                      <p className="text-base font-bold text-[#18201D]">
                        {formatShortName(report.assignedOfficer.name)}
                      </p>
                      <p className="flex items-center gap-2 text-sm text-[#4A5550]">
                        <Mail
                          className="h-4 w-4 shrink-0 text-[#6B7671]"
                          aria-hidden="true"
                        />
                        <span>{report.assignedOfficer.email}</span>
                      </p>
                    </>
                  ) : (
                    <p className="text-sm leading-[1.6] text-[#4A5550]">
                      Belum ditetapkan. Verifikasi laporan ini untuk mengambil
                      alih penanganan lapangan.
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 3: Location Map */}
            <section className="space-y-5 border-t border-[#DCE4DF] pt-10">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Lokasi di Peta Cirebon
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  Titik koordinat yang ditandai pelapor saat mengirim aduan.
                </p>
              </div>

              <ReportDetailMap
                latitude={report.latitude}
                longitude={report.longitude}
                status={report.status}
                ticketNumber={report.ticketNumber}
                title={report.title}
              />
            </section>

            {/* Section 4: Chronological Handling History */}
            <section className="space-y-6 border-t border-[#DCE4DF] pt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                    Riwayat Penanganan
                  </h2>
                  <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                    Catatan kronologis setiap perubahan status laporan ini.
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[#4A5550]">
                  {report.auditLogs.length} catatan
                </span>
              </div>

              <AuditTrailTimeline logs={report.auditLogs} />
            </section>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
