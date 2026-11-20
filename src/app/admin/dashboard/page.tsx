import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  PenSquare,
  ScrollText,
  BookOpen,
} from "lucide-react";
import { requireRole } from "@/lib/auth-guard";
import { getAdminDashboardAnalytics } from "@/lib/analytics";
import {
  AUDIT_ENTITY_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  ROLE_BADGE_CONFIG,
  getAuditStateDisplay,
  formatDateTimeWIB,
} from "@/lib/status-meta";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Ringkasan Surveilans Admin | CivicCare Kabupaten Cirebon",
  description:
    "Dasbor surveilans penyakit eksekutif, kepatuhan SLA, sebaran spasial Kabupaten Cirebon, dan jejak audit keamanan CivicCare.",
};

const PRIORITY_BAR_CLASSES: Record<string, string> = {
  CRITICAL: "bg-rose-600",
  HIGH: "bg-amber-600",
  MEDIUM: "bg-teal-600",
  LOW: "bg-zinc-400",
};

export default async function AdminDashboardPage() {
  const user = await requireRole(["ADMIN"]);
  const analytics = await getAdminDashboardAnalytics();
  const { kpi } = analytics;

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[{ label: "Ringkasan Surveilans" }]}
        headerAction={
          <div className="flex items-center gap-2">
            <Link href="/admin/audit-logs">
              <Button variant="outline" size="sm">
                <ScrollText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Audit Log</span>
              </Button>
            </Link>
            <Link href="/admin/blog/new">
              <Button variant="primary" size="sm">
                <PenSquare className="h-3.5 w-3.5" />
                <span>Tulis Buletin</span>
              </Button>
            </Link>
          </div>
        }
      >
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Ringkasan Operasi &amp; Surveilans Kabupaten Cirebon
            </h1>
            <p className="mt-1 text-base text-zinc-600">
              Pemantauan terpadu work order infrastruktur publik, surveilans
              penyakit &amp; sanitasi, kepatuhan SLA lapangan, dan publikasi
              buletin resmi.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/blog">
              <Button variant="outline" size="sm">
                <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                <span>Kelola Buletin ({kpi.publishedBlogCount} Terbit)</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Row 1: 4-Column Executive KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Card 1: Total Laporan & Proyek Terpantau */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                    Total Laporan &amp; Proyek
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-4xl">
                    {kpi.totalReports}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    {kpi.infrastructureCount} infrastruktur •{" "}
                    {kpi.healthSanitationCount} kesehatan/sanitasi
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-[#F4F6F3] text-zinc-700">
                  <Activity className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Rasio Penyelesaian & Kepatuhan SLA */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                    Rasio Penyelesaian &amp; SLA
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-emerald-700 sm:text-4xl">
                    {kpi.resolutionRatePercent}
                  </p>
                  <div className="pt-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{
                          width: `${Math.min(100, Math.max(0, kpi.resolutionRateValue))}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1.5 font-mono text-xs tabular-nums text-zinc-500">
                      Kepatuhan SLA: {kpi.slaCompliancePercent} (
                      {kpi.slaOnTimeCount}/{kpi.slaEvaluatedCount} tepat waktu)
                    </p>
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Rata-rata Waktu Penanganan */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                    Rata-rata Waktu Penanganan
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-4xl">
                    {kpi.avgResolutionHours}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    Durasi lapor hingga status Selesai
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-teal-50 text-teal-700">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Kasus Prioritas Darurat/Tinggi & Buletin */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                    Prioritas Tinggi / Darurat Aktif
                  </p>
                  <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-rose-700 sm:text-4xl">
                    {kpi.criticalActiveCount}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    {kpi.submittedCount} baru • {kpi.inProgressCount} ditangani
                    • {kpi.publishedBlogCount} buletin terbit
                  </p>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 2: 12-Column Surveillance Map & Status/Priority Distribution */}
        <div
          id="surveillance-map"
          className="grid grid-cols-1 gap-5 xl:grid-cols-12"
        >
          {/* Left 7 cols: Interactive Multi-Status Kabupaten Cirebon Map */}
          <Card className="xl:col-span-7">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    Peta Surveilans Multi-Status Kabupaten Cirebon
                  </CardTitle>
                  <CardDescription>
                    Sebaran seluruh proyek penanganan penyakit lintas kecamatan
                    beserta filter kategori, status, dan tingkat prioritas.
                  </CardDescription>
                </div>
                <span className="hidden rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] text-zinc-600 sm:inline-flex">
                  5 Status FSM
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <SpatialMapWrapper
                reports={analytics.spatialReports}
                categories={analytics.filterCategories}
                districts={analytics.filterDistricts}
                detailBasePath="/petugas/laporan"
                heightClass="h-[340px] sm:h-[400px]"
              />
            </CardContent>
          </Card>

          {/* Right 5 cols: Status Distribution Donut + Priority Summary */}
          <Card className="xl:col-span-5">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>Distribusi Status &amp; Prioritas Kasus</CardTitle>
              <CardDescription>
                Proporsi tiket pada 5 tahap State Machine dan klasifikasi
                urgensi penanganan lapangan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 pt-4">
              <StatusDistributionChart
                data={analytics.reportsByStatus}
                totalReports={kpi.totalReports}
              />

              <div className="border-t border-zinc-200/80 pt-4">
                <p className="mb-2.5 text-xs font-semibold text-zinc-800">
                  Komposisi Tingkat Prioritas
                </p>
                <div className="space-y-2">
                  {analytics.reportsByPriority.map((item) => {
                    const cfg = PRIORITY_LEVEL_CONFIG[item.priority];
                    const barClass =
                      PRIORITY_BAR_CLASSES[item.priority] ?? "bg-zinc-400";
                    return (
                      <div key={item.priority} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`inline-flex rounded-full border px-2 py-0 text-[10px] font-medium ${cfg.badgeClass}`}
                            >
                              {item.label}
                            </span>
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-zinc-600">
                            {item.count} kasus ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                          <div
                            className={`h-full rounded-full ${barClass}`}
                            style={{
                              width: `${Math.min(100, Math.max(0, item.percentage))}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Row 3: 12-Column Analytical Breakdown */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>Volume &amp; Penyelesaian per Kategori Layanan</CardTitle>
              <CardDescription>
                Perbandingan total laporan masuk dan proyek tuntas lintas domain
                infrastruktur publik serta kesehatan &amp; sanitasi.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <CategoryBreakdownChart data={analytics.reportsByCategory} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle>
                Distribusi Infrastruktur vs Kesehatan per Kecamatan
              </CardTitle>
              <CardDescription>
                Perbandingan volume work order infrastruktur publik dan
                surveilans penyakit/sanitasi di Kabupaten Cirebon.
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
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Aktivitas Audit Keamanan Terbaru</CardTitle>
                <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-600">
                  IMMUTABLE TRAIL
                </span>
              </div>
              <CardDescription>
                6 catatan perubahan terakhir pada laporan penyakit, buletin
                resmi, dan data master yang dicatat secara atomik.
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
              <>
                {/* Desktop Official shadcn/ui Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-zinc-50/80 hover:bg-zinc-50/80">
                        <TableHead className="px-4 text-xs">Waktu</TableHead>
                        <TableHead className="px-4 text-xs">
                          Entitas &amp; Referensi
                        </TableHead>
                        <TableHead className="px-4 text-xs">
                          Aktor &amp; Peran
                        </TableHead>
                        <TableHead className="px-4 text-xs">Transisi</TableHead>
                        <TableHead className="px-4 text-xs">Catatan</TableHead>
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

                        return (
                          <TableRow key={log.id} className="text-xs">
                            <TableCell className="whitespace-nowrap px-4 py-3 font-mono text-[11px] tabular-nums text-zinc-500">
                              {formatDateTimeWIB(log.createdAt)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex rounded-full border px-1.5 py-0 text-[10px] font-medium ${entityCfg.badgeClass}`}
                                >
                                  {entityCfg.label}
                                </span>
                                {log.reportId ? (
                                  <Link
                                    href={`/petugas/laporan/${log.reportId}`}
                                    className="font-mono font-medium tabular-nums text-teal-700 hover:underline"
                                  >
                                    {log.targetLabel}
                                  </Link>
                                ) : log.blogPostId ? (
                                  <Link
                                    href={`/admin/blog/${log.blogPostId}/edit`}
                                    className="font-mono font-medium text-teal-700 hover:underline"
                                  >
                                    {log.targetLabel}
                                  </Link>
                                ) : (
                                  <span className="font-mono text-[11px] font-medium text-zinc-600">
                                    {log.targetLabel}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">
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
                            </TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">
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
                            </TableCell>
                            <TableCell className="max-w-xs px-4 py-3 text-zinc-600">
                              <p className="line-clamp-1">{log.note}</p>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="divide-y divide-zinc-200/80 md:hidden">
                  {analytics.recentAuditLogs.map((log) => {
                    const prevCfg = log.previousState
                      ? getAuditStateDisplay(log.previousState)
                      : null;
                    const nextCfg = getAuditStateDisplay(log.newState);
                    const roleCfg = ROLE_BADGE_CONFIG[log.actorRole];
                    const entityCfg = AUDIT_ENTITY_CONFIG[log.entityType];

                    return (
                      <div key={log.id} className="space-y-2 p-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${entityCfg.badgeClass}`}
                          >
                            {entityCfg.label}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums text-zinc-500">
                            {formatDateTimeWIB(log.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          {log.reportId ? (
                            <Link
                              href={`/petugas/laporan/${log.reportId}`}
                              className="font-mono font-semibold text-teal-700 hover:underline"
                            >
                              {log.targetLabel}
                            </Link>
                          ) : log.blogPostId ? (
                            <Link
                              href={`/admin/blog/${log.blogPostId}/edit`}
                              className="font-mono font-semibold text-teal-700 hover:underline"
                            >
                              {log.targetLabel}
                            </Link>
                          ) : (
                            <span className="font-mono font-semibold text-zinc-700">
                              {log.targetLabel}
                            </span>
                          )}
                          <div className="flex items-center gap-1">
                            {prevCfg && (
                              <>
                                <span
                                  className={`inline-flex rounded-full border px-1.5 py-0 text-[10px] font-medium ${prevCfg.badgeClass}`}
                                >
                                  {prevCfg.shortLabel}
                                </span>
                                <ArrowRight className="h-3 w-3 text-zinc-400" />
                              </>
                            )}
                            <span
                              className={`inline-flex rounded-full border px-1.5 py-0 text-[10px] font-medium ${nextCfg.badgeClass}`}
                            >
                              {nextCfg.shortLabel}
                            </span>
                          </div>
                        </div>
                        <p className="text-zinc-600">{log.note}</p>
                        <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                          <span className="font-medium text-zinc-800">
                            {log.actorName}
                          </span>
                          <span
                            className={`inline-flex rounded-full border px-1.5 py-0 text-[10px] font-medium ${roleCfg.badgeClass}`}
                          >
                            {roleCfg.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </React.Suspense>
  );
}
