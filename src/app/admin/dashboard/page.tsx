import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  FileStack,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Tags,
  Building2,
  ScrollText,
} from "lucide-react";
import { requireRole } from "@/lib/auth-guard";
import { getAdminDashboardAnalytics } from "@/lib/analytics";
import {
  REPORT_STATUS_CONFIG,
  ROLE_BADGE_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SpatialMapWrapper } from "@/components/maps/spatial-map-wrapper";
import { StatusDistributionChart } from "@/components/admin/charts/status-distribution-chart";
import { CategoryBreakdownChart } from "@/components/admin/charts/category-breakdown-chart";
import { DistrictBreakdownChart } from "@/components/admin/charts/district-breakdown-chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Admin Surveillance Command Center | CivicCare",
  description:
    "Pusat kendali pengawasan eksekutif, analitik Recharts, peta sebaran multi-status, dan audit log global CivicCare.",
};

export default async function AdminDashboardPage() {
  const user = await requireRole(["ADMIN"]);
  const analytics = await getAdminDashboardAnalytics();
  const { kpi } = analytics;

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[{ label: "Surveillance Overview" }]}
        headerAction={
          <div className="flex items-center gap-2">
            <Link href="/admin/master/categories">
              <Button variant="outline" size="sm">
                <Tags className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Master Data</span>
              </Button>
            </Link>
            <Link href="/admin/audit-logs">
              <Button variant="default" size="sm">
                <ScrollText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Audit Ledger</span>
              </Button>
            </Link>
          </div>
        }
      >
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Executive Surveillance Command Center
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Pemantauan KPI operasional layanan publik, distribusi spasial
              multi-status, dan akuntabilitas penanganan lapangan secara waktu
              nyata.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/master/districts">
              <Button variant="outline" size="sm">
                <Building2 className="h-3.5 w-3.5 text-zinc-500" />
                <span>Kelola Wilayah</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Row 1: 4-Column Executive KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Total Laporan */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Total Laporan Masuk
                  </p>
                  <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950">
                    {kpi.totalReports}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-zinc-500">
                    {kpi.activeReports} aktif • {kpi.rejectedReports} ditolak
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700">
                  <FileStack className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Rasio Penyelesaian */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Rasio Penyelesaian
                  </p>
                  <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-emerald-700">
                    {kpi.resolutionRatePercent}
                  </p>
                  <div className="pt-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, kpi.resolutionRateValue))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-zinc-500">
                      {kpi.resolvedReports} selesai dari {kpi.nonRejectedReports}{" "}
                      tiket valid
                    </p>
                  </div>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Rata-rata Waktu Selesai */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Rata-rata Waktu Selesai
                  </p>
                  <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950">
                    {kpi.avgResolutionHours}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-zinc-500">
                    Durasi lapor → RESOLVED
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-sky-200 bg-sky-50 text-sky-700">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Antrean Aktif Perlu Tindakan */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Antrean Aktif Perlu Tindakan
                  </p>
                  <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-amber-700">
                    {kpi.activeReports}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-zinc-500">
                    {kpi.submittedCount} baru • {kpi.verifiedCount} verif •{" "}
                    {kpi.inProgressCount} proses
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-amber-200 bg-amber-50 text-amber-700">
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: 12-Column Surveillance Split */}
        <div
          id="surveillance-map"
          className="grid grid-cols-1 gap-5 xl:grid-cols-12"
        >
          {/* Left 7 cols: Interactive Multi-Status Spatial Surveillance Map */}
          <Card className="xl:col-span-7">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Peta Surveillance Multi-Status</CardTitle>
                  <CardDescription>
                    Sebaran seluruh titik pengaduan (termasuk Menunggu
                    Verifikasi &amp; Ditolak) untuk identifikasi hotspot kota.
                  </CardDescription>
                </div>
                <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 sm:inline-flex">
                  OSM Live Layer
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <SpatialMapWrapper
                reports={analytics.spatialReports}
                categories={analytics.filterCategories}
                districts={analytics.filterDistricts}
                detailBasePath="/petugas/laporan"
                heightClass="h-[390px]"
              />
            </CardContent>
          </Card>

          {/* Right 5 cols: Status Distribution Donut Chart */}
          <Card className="xl:col-span-5">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>Distribusi Status Tiket (FSM)</CardTitle>
              <CardDescription>
                Proporsi seluruh laporan pada 5 tahap State Machine CivicCare.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <StatusDistributionChart
                data={analytics.reportsByStatus}
                totalReports={kpi.totalReports}
              />
            </CardContent>
          </Card>
        </div>

        {/* Row 3: 12-Column Analytical Breakdown */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>Volume &amp; Penyelesaian per Kategori</CardTitle>
              <CardDescription>
                Perbandingan total laporan masuk dan tiket selesai pada tiap
                kategori infrastruktur.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <CategoryBreakdownChart data={analytics.reportsByCategory} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>Distribusi Laporan per Wilayah (Kecamatan)</CardTitle>
              <CardDescription>
                Sebaran beban penanganan laporan pada setiap kode wilayah
                administratif.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <DistrictBreakdownChart data={analytics.reportsByDistrict} />
            </CardContent>
          </Card>
        </div>

        {/* Row 4: Recent System Audit Activity (6-Row Preview) */}
        <Card>
          <CardHeader className="flex flex-col justify-between gap-3 border-b border-zinc-200/80 pb-3.5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Aktivitas Audit Log Terbaru</CardTitle>
                <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600">
                  IMMUTABLE TRAIL
                </span>
              </div>
              <CardDescription>
                6 catatan transisi status terakhir yang dieksekusi secara
                atomik di seluruh sistem.
              </CardDescription>
            </div>

            <Link href="/admin/audit-logs">
              <Button variant="outline" size="sm">
                <span>Lihat Semua Audit Log</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="p-0">
            {analytics.recentAuditLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-zinc-500">
                Belum ada catatan aktivitas audit yang terekam.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200/80 bg-zinc-50/80 text-zinc-500">
                      <th className="px-4 py-2.5 font-medium">Waktu</th>
                      <th className="px-4 py-2.5 font-medium">Nomor Tiket</th>
                      <th className="px-4 py-2.5 font-medium">Aktor &amp; Role</th>
                      <th className="px-4 py-2.5 font-medium">Transisi</th>
                      <th className="px-4 py-2.5 font-medium">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 bg-white">
                    {analytics.recentAuditLogs.map((log) => {
                      const prevCfg = log.previousStatus
                        ? REPORT_STATUS_CONFIG[log.previousStatus]
                        : null;
                      const nextCfg = REPORT_STATUS_CONFIG[log.newStatus];
                      const roleCfg = ROLE_BADGE_CONFIG[log.actorRole];

                      return (
                        <tr
                          key={log.id}
                          className="transition-colors hover:bg-zinc-50/80"
                        >
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] tabular-nums text-zinc-500">
                            {formatDateTimeWIB(log.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <Link
                              href={`/petugas/laporan/${log.reportId}`}
                              className="font-mono font-medium tabular-nums text-blue-600 hover:underline"
                            >
                              {log.ticketNumber}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-zinc-900">
                                {log.actorName}
                              </span>
                              <span
                                className={`inline-flex rounded-full border px-1.5 py-0 text-[10px] font-medium ${roleCfg.badgeClass}`}
                              >
                                {roleCfg.label}
                              </span>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              {prevCfg ? (
                                <>
                                  <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${prevCfg.badgeClass}`}
                                  >
                                    {prevCfg.shortLabel}
                                  </span>
                                  <ArrowRight className="h-3 w-3 text-zinc-400" />
                                </>
                              ) : null}
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${nextCfg.badgeClass}`}
                              >
                                {nextCfg.shortLabel}
                              </span>
                            </div>
                          </td>
                          <td className="max-w-xs px-4 py-3 text-zinc-600">
                            <p className="line-clamp-1">{log.note}</p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </React.Suspense>
  );
}
