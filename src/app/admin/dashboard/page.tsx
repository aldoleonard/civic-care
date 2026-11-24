import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { requireRole } from "@/lib/auth-guard";
import {
  getAdminDashboardAnalytics,
  parseAnalyticsDateRange,
} from "@/lib/analytics";
import { DashboardDateRangeFilter } from "@/components/admin/date-range-filter";
import {
  AUDIT_ENTITY_CONFIG,
  ROLE_BADGE_CONFIG,
  getAuditStateDisplay,
  formatDateTimeWIB,
} from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SpatialMapWrapper } from "@/components/maps/spatial-map-wrapper";
import { StatusDistributionChart } from "@/components/admin/charts/status-distribution-chart";
import { CategoryBreakdownChart } from "@/components/admin/charts/category-breakdown-chart";
import { DistrictBreakdownChart } from "@/components/admin/charts/district-breakdown-chart";
import { SurveillanceTrendChart } from "@/components/admin/charts/surveillance-trend-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Ringkasan Surveilans",
  description:
    "Dasbor surveilans eksekutif, kepatuhan SLA, sebaran spasial Kabupaten Cirebon, dan jejak audit keamanan Civic Care.",
};

const PRIORITY_COLORS: Record<string, string> = {
  CRITICAL: "#DC2626",
  HIGH: "#D97706",
  MEDIUM: "#1B614B",
  LOW: "#64748B",
};

const STATE_DOT_COLORS: Record<string, string> = {
  SUBMITTED: "#64748B",
  VERIFIED: "#0284C7",
  IN_PROGRESS: "#D97706",
  RESOLVED: "#1B614B",
  REJECTED: "#DC2626",
  PUBLISHED: "#1B614B",
  DRAFT: "#D97706",
  ARCHIVED: "#64748B",
};

function formatShortName(rawName: string): string {
  return rawName.replace(/\s*\([^)]*\)\s*/g, "").trim() || rawName;
}

interface AdminDashboardPageProps {
  searchParams: Promise<{ range?: string }>;
}

export default async function AdminDashboardPage({
  searchParams,
}: AdminDashboardPageProps) {
  const user = await requireRole(["ADMIN"]);
  const resolvedParams = await searchParams;
  const activeRange = parseAnalyticsDateRange(resolvedParams.range);
  const analytics = await getAdminDashboardAnalytics(activeRange);
  const { kpi } = analytics;

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[{ label: "Ringkasan Surveilans" }]}
      >
        <div className="space-y-10">
          {/* Page Heading + Global Date Range Filter */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
                Ringkasan Operasi &amp; Surveilans
              </h1>
              <p className="mt-2 max-w-[58ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
                Pantau aduan infrastruktur, kesehatan, dan SLA Cirebon.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:w-auto lg:justify-end">
              <DashboardDateRangeFilter activeRange={activeRange} />
              <Link
                href="/admin/blog"
                className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#1B614B] py-1.5 pl-5 pr-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Kelola Buletin</span>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#14362B] px-2 text-xs font-bold leading-none tabular-nums text-white">
                  {kpi.publishedBlogCount}
                </span>
              </Link>
            </div>
          </div>

          {/* Section 1: Open Editorial 4-Column Stat Strip (Consistent 2-Font System) */}
          <section
            aria-label="Ringkasan Metrik Utama"
            className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 xl:grid-cols-4"
          >
            <div className="flex flex-col justify-between gap-1.5 sm:gap-2">
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#14362B]"
                />
                <span>Total Laporan</span>
              </p>
              <p className="font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight text-[#18201D] sm:text-3xl xl:text-4xl">
                {kpi.totalReports}
              </p>
              <p className="flex flex-col gap-0.5 text-xs tabular-nums text-[#4A5550] sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:text-sm">
                <span>{kpi.infrastructureCount} infrastruktur</span>
                <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
                  ·
                </span>
                <span>{kpi.healthSanitationCount} kesehatan</span>
              </p>
            </div>

            <div className="flex flex-col justify-between gap-1.5 sm:gap-2 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#1B614B]"
                />
                <span>Penyelesaian &amp; SLA</span>
              </p>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <p className="font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight text-[#1B614B] sm:text-3xl xl:text-4xl">
                  {kpi.resolutionRatePercent}
                </p>
                <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-[#14362B] sm:text-sm">
                  SLA {kpi.slaCompliancePercent}
                </span>
              </div>
              <p className="text-xs tabular-nums text-[#4A5550] sm:text-sm">
                {kpi.slaOnTimeCount} dari {kpi.slaEvaluatedCount} tepat waktu
              </p>
            </div>

            <div className="flex flex-col justify-between gap-1.5 sm:gap-2 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#0284C7]"
                />
                <span>Rata-rata Tuntas</span>
              </p>
              <p className="font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight text-[#18201D] sm:text-3xl xl:text-4xl">
                {kpi.avgResolutionHours}
              </p>
              <p className="text-xs tabular-nums text-[#4A5550] sm:text-sm">
                {kpi.feedbackCount > 0 && kpi.avgSatisfactionRating !== null
                  ? `Kepuasan ${Number.isInteger(kpi.avgSatisfactionRating) ? kpi.avgSatisfactionRating : kpi.avgSatisfactionRating.toFixed(1)}/5 (${kpi.feedbackCount} ulasan)`
                  : "Durasi masuk hingga selesai"}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-1.5 sm:gap-2 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full bg-[#DC2626]"
                />
                <span>Darurat &amp; Tinggi</span>
              </p>
              <p className="font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight text-[#B91C1C] sm:text-3xl xl:text-4xl">
                {kpi.criticalActiveCount}
              </p>
              <p className="flex flex-col gap-0.5 text-xs tabular-nums text-[#4A5550] sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:text-sm">
                <span>{kpi.submittedCount} baru</span>
                <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
                  ·
                </span>
                <span>{kpi.inProgressCount} ditangani</span>
              </p>
            </div>
          </section>

          {/* Section 2: Map + Status & Priority Split */}
          <section
            id="surveillance-map"
            className="grid grid-cols-1 gap-10 xl:grid-cols-12"
          >
            <div className="space-y-5 xl:col-span-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Peta Sebaran Laporan Cirebon
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  Saring titik laporan menurut domain, wilayah, dan status.
                </p>
              </div>

              <SpatialMapWrapper
                reports={analytics.spatialReports}
                categories={analytics.filterCategories}
                districts={analytics.filterDistricts}
                detailBasePath="/petugas/laporan"
                heightClass="h-[380px] sm:h-[460px]"
              />
            </div>

            <div className="space-y-8 xl:col-span-4 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Distribusi Status
                </h2>
                <p className="mt-1.5 text-base text-[#4A5550]">
                  Proporsi laporan pada tiap tahap penanganan.
                </p>
              </div>

              <StatusDistributionChart
                data={analytics.reportsByStatus}
                totalReports={kpi.totalReports}
              />

              {/* Clean Priority Breakdown (Zero Bordered Pill Clutter) */}
              <div className="border-t border-[#DCE4DF] pt-6">
                <h3 className="mb-4 text-base font-bold text-[#18201D]">
                  Tingkat Prioritas
                </h3>
                <div className="space-y-3.5">
                  {analytics.reportsByPriority.map((item) => {
                    const color =
                      PRIORITY_COLORS[item.priority] ?? "#64748B";
                    return (
                      <div key={item.priority} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <span>{item.label}</span>
                          </span>
                          <span className="tabular-nums text-[#4A5550]">
                            <strong className="font-semibold text-[#18201D]">
                              {item.count}
                            </strong>{" "}
                            kasus ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2EF]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2.5: Disease Surveillance Trend + Health Hotspot Early Warning */}
          <section className="grid grid-cols-1 gap-10 border-t border-[#DCE4DF] pt-10 xl:grid-cols-12">
            <div className="flex flex-col space-y-5 xl:col-span-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Tren Kasus Harian
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  Pergerakan harian kasus penyakit, sanitasi, dan infrastruktur.
                </p>
              </div>
              <SurveillanceTrendChart data={analytics.dailyTrend} />
            </div>

            <div className="flex flex-col justify-between gap-6 xl:col-span-4 xl:border-l xl:border-[#DCE4DF] xl:pl-8">
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                    Pantauan Hotspot Kesehatan
                  </h2>
                  <p className="mt-1.5 text-base text-[#4A5550]">
                    Kecamatan dengan kasus aktif penyakit &amp; sanitasi.
                  </p>
                </div>

                {analytics.healthHotspots.length > 0 && (
                  <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 border-y border-[#EEF2EF] py-2.5 text-sm">
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-2 font-semibold text-[#B91C1C]">
                        <svg
                          width="8"
                          height="8"
                          viewBox="0 0 8 8"
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0"
                        >
                          <circle cx="4" cy="4" r="4" fill="#DC2626" />
                        </svg>
                        <span className="tabular-nums">
                          {
                            analytics.healthHotspots.filter(
                              (s) => s.alertLevel === "SIAGA"
                            ).length
                          }{" "}
                          Siaga
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 font-semibold text-[#B45309]">
                        <svg
                          width="8"
                          height="8"
                          viewBox="0 0 8 8"
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0"
                        >
                          <circle cx="4" cy="4" r="4" fill="#D97706" />
                        </svg>
                        <span className="tabular-nums">
                          {
                            analytics.healthHotspots.filter(
                              (s) => s.alertLevel === "WASPADA"
                            ).length
                          }{" "}
                          Waspada
                        </span>
                      </span>
                    </div>
                    <span className="tabular-nums text-[#4A5550]">
                      {analytics.healthHotspots.reduce(
                        (sum, s) => sum + s.activeHealthCases,
                        0
                      )}{" "}
                      kasus aktif
                    </span>
                  </div>
                )}

                {analytics.healthHotspots.length === 0 ? (
                  <div className="squircle-md border border-dashed border-[#DCE4DF] bg-[#F8FAF8] p-6 text-sm text-[#4A5550]">
                    Tidak ada kasus aktif penyakit dan sanitasi saat ini.
                  </div>
                ) : (
                  <ul className="divide-y divide-[#EEF2EF]">
                    {analytics.healthHotspots.map((spot) => {
                      const isSiaga = spot.alertLevel === "SIAGA";
                      return (
                        <li
                          key={spot.districtId}
                          className="flex w-full max-w-none items-center justify-between gap-4 py-4 first:pt-1 last:pb-1"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <svg
                                width="10"
                                height="10"
                                viewBox="0 0 10 10"
                                aria-hidden="true"
                                className="h-2.5 w-2.5 shrink-0"
                              >
                                <circle
                                  cx="5"
                                  cy="5"
                                  r="5"
                                  fill={isSiaga ? "#DC2626" : "#D97706"}
                                />
                              </svg>
                              <Link
                                href={`/petugas/queue?domain=HEALTH_SANITATION&districtId=${spot.districtId}`}
                                className="truncate text-base font-bold text-[#18201D] transition-colors hover:text-[#1B614B]"
                              >
                                {spot.districtName.replace(/^Kecamatan\s+/i, "")}
                              </Link>
                              <span
                                aria-hidden="true"
                                className="text-[#9AA8A1]"
                              >
                                ·
                              </span>
                              <span
                                className={`text-sm font-semibold ${
                                  isSiaga
                                    ? "text-[#B91C1C]"
                                    : "text-[#B45309]"
                                }`}
                              >
                                {isSiaga ? "Siaga" : "Waspada"}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-sm text-[#4A5550]">
                              {spot.topCategoryName}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-base font-bold tabular-nums text-[#18201D]">
                              {spot.activeHealthCases} aktif
                            </p>
                            {spot.criticalHighCases > 0 ? (
                              <p className="text-sm font-medium tabular-nums text-[#B91C1C]">
                                {spot.criticalHighCases} darurat/tinggi
                              </p>
                            ) : (
                              <p className="text-sm tabular-nums text-[#4A5550]">
                                {spot.totalHealthCases} total
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div className="border-t border-[#EEF2EF] pt-4">
                <Link
                  href="/petugas/queue?domain=HEALTH_SANITATION"
                  className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors hover:text-[#144B3A]"
                >
                  <span>Buka Antrean Kesehatan &amp; Sanitasi</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* Section 3: Open 2-Column Analytical Breakdown (Equal Height Columns) */}
          <section className="grid grid-cols-1 gap-10 border-t border-[#DCE4DF] pt-10 lg:grid-cols-2">
            <div className="flex flex-col space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Volume &amp; Penyelesaian per Kategori
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  Perbandingan laporan masuk dan tuntas per kategori.
                </p>
              </div>
              <CategoryBreakdownChart data={analytics.reportsByCategory} />
            </div>

            <div className="flex flex-col space-y-5 lg:border-l lg:border-[#DCE4DF] lg:pl-10">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Sebaran Laporan per Kecamatan
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  Sebaran aduan infrastruktur dan kesehatan per wilayah.
                </p>
              </div>
              <DistrictBreakdownChart data={analytics.reportsByDistrict} />
            </div>
          </section>

          {/* Section 4: Smooth iOS Squircle Audit Activity Table (Zero Badge Soup) */}
          <section className="space-y-5 border-t border-[#DCE4DF] pt-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#18201D]">
                  Aktivitas Audit Terbaru
                </h2>
                <p className="mt-1.5 max-w-[58ch] text-base text-[#4A5550]">
                  6 catatan perubahan terakhir pada laporan dan buletin.
                </p>
              </div>

              <Link
                href="/admin/audit-logs"
                className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-base font-semibold text-[#1B614B] hover:text-[#144B3A]"
              >
                <span>Lihat Semua Audit Log</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {analytics.recentAuditLogs.length === 0 ? (
              <div className="squircle-lg border border-dashed border-[#DCE4DF] bg-[#F8FAF8] p-10 text-center text-sm text-[#4A5550]">
                Belum ada catatan aktivitas audit yang terekam.
              </div>
            ) : (
              <>
                <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>Waktu</TableHead>
                        <TableHead>Referensi</TableHead>
                        <TableHead>Aktor</TableHead>
                        <TableHead>Perubahan Status</TableHead>
                        <TableHead>Catatan</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analytics.recentAuditLogs.map((log) => {
                        const prevCfg = log.previousState
                          ? getAuditStateDisplay(log.previousState)
                          : null;
                        const nextCfg = getAuditStateDisplay(log.newState);
                        const roleCfg = ROLE_BADGE_CONFIG[log.actorRole];
                        const entityCfg = AUDIT_ENTITY_CONFIG[log.entityType];
                        const nextDot =
                          STATE_DOT_COLORS[log.newState] ?? nextCfg.hex;

                        return (
                          <TableRow key={log.id}>
                            <TableCell className="whitespace-nowrap text-sm tabular-nums text-[#4A5550]">
                              {formatDateTimeWIB(log.createdAt)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <span className="text-sm text-[#4A5550]">
                                  {entityCfg.label}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="text-[#9AA8A1]"
                                >
                                  ·
                                </span>
                                {log.reportId ? (
                                  <Link
                                    href={`/petugas/laporan/${log.reportId}`}
                                    className="font-mono text-[13px] font-semibold tabular-nums text-[#1B614B] hover:underline"
                                  >
                                    {log.targetLabel}
                                  </Link>
                                ) : log.blogPostId ? (
                                  <Link
                                    href={`/admin/blog/${log.blogPostId}/edit`}
                                    className="text-sm font-semibold text-[#1B614B] hover:underline"
                                  >
                                    {log.targetLabel}
                                  </Link>
                                ) : (
                                  <span className="text-sm font-semibold text-[#18201D]">
                                    {log.targetLabel}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <span className="font-semibold text-[#18201D]">
                                  {formatShortName(log.actorName)}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="text-[#9AA8A1]"
                                >
                                  ·
                                </span>
                                <span className="text-sm text-[#4A5550]">
                                  {roleCfg.label}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              <div className="inline-flex items-center gap-2 text-sm">
                                {prevCfg ? (
                                  <>
                                    <span className="text-[#4A5550]">
                                      {prevCfg.shortLabel}
                                    </span>
                                    <ArrowRight
                                      className="h-3.5 w-3.5 text-[#8C9993]"
                                      aria-hidden="true"
                                    />
                                  </>
                                ) : null}
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#18201D]">
                                  <span
                                    aria-hidden="true"
                                    className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                    style={{ backgroundColor: nextDot }}
                                  />
                                  <span>{nextCfg.shortLabel}</span>
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-sm text-sm text-[#4A5550]">
                              <p className="line-clamp-1">{log.note}</p>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile iOS Squircle Audit List */}
                <div className="squircle-lg divide-y divide-[#EEF2EF] overflow-hidden border border-[#DCE4DF] bg-white px-5 md:hidden">
                  {analytics.recentAuditLogs.map((log) => {
                    const prevCfg = log.previousState
                      ? getAuditStateDisplay(log.previousState)
                      : null;
                    const nextCfg = getAuditStateDisplay(log.newState);
                    const roleCfg = ROLE_BADGE_CONFIG[log.actorRole];
                    const entityCfg = AUDIT_ENTITY_CONFIG[log.entityType];
                    const nextDot =
                      STATE_DOT_COLORS[log.newState] ?? nextCfg.hex;

                    return (
                      <div key={log.id} className="space-y-2 py-4 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-medium text-[#4A5550]">
                            {entityCfg.label}
                          </span>
                          <span className="tabular-nums text-[#4A5550]">
                            {formatDateTimeWIB(log.createdAt)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {log.reportId ? (
                            <Link
                              href={`/petugas/laporan/${log.reportId}`}
                              className="font-mono text-[13px] font-semibold text-[#1B614B] hover:underline"
                            >
                              {log.targetLabel}
                            </Link>
                          ) : log.blogPostId ? (
                            <Link
                              href={`/admin/blog/${log.blogPostId}/edit`}
                              className="font-semibold text-[#1B614B] hover:underline"
                            >
                              {log.targetLabel}
                            </Link>
                          ) : (
                            <span className="font-semibold text-[#18201D]">
                              {log.targetLabel}
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1.5 text-sm">
                            {prevCfg && (
                              <>
                                <span className="text-[#4A5550]">
                                  {prevCfg.shortLabel}
                                </span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 text-[#8C9993]"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#18201D]">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                style={{ backgroundColor: nextDot }}
                              />
                              <span>{nextCfg.shortLabel}</span>
                            </span>
                          </span>
                        </div>

                        <p className="text-sm leading-[1.55] text-[#4A5550]">
                          {log.note}
                        </p>

                        <p className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                          <strong className="font-semibold text-[#18201D]">
                            {formatShortName(log.actorName)}
                          </strong>
                          <span aria-hidden="true" className="text-[#9AA8A1]">
                            ·
                          </span>
                          <span>{roleCfg.label}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>
      </DashboardShell>
    </React.Suspense>
  );
}
