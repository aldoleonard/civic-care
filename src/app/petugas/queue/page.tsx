import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Prisma, ReportStatus } from "@prisma/client";
import {
  Inbox,
  CheckCircle2,
  Wrench,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { formatDateTimeWIB } from "@/lib/status-config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/reports/status-badge";
import {
  QueueFilters,
  type StatusCounts,
} from "@/components/petugas/queue-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Antrean Tugas Lapangan | CivicCare",
  description:
    "Workspace triase, verifikasi, penanganan lapangan, dan penyelesaian laporan publik untuk Petugas CivicCare.",
};

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));

interface PetugasQueuePageProps {
  searchParams: Promise<{
    status?: string;
    districtId?: string;
    categoryId?: string;
    q?: string;
  }>;
}

export default async function PetugasQueuePage({
  searchParams,
}: PetugasQueuePageProps) {
  const user = await requireRole(["PETUGAS", "ADMIN"]);
  const resolvedParams = await searchParams;

  const rawStatus = resolvedParams.status ?? "ALL";
  const activeStatus: "ALL" | ReportStatus = VALID_STATUSES.has(rawStatus)
    ? (rawStatus as ReportStatus)
    : "ALL";
  const activeDistrictId = resolvedParams.districtId?.trim() ?? "";
  const activeCategoryId = resolvedParams.categoryId?.trim() ?? "";
  const activeSearch = resolvedParams.q?.trim() ?? "";

  const whereClause: Prisma.ReportWhereInput = {};
  if (activeStatus !== "ALL") {
    whereClause.status = activeStatus;
  }
  if (activeDistrictId) {
    whereClause.districtId = activeDistrictId;
  }
  if (activeCategoryId) {
    whereClause.categoryId = activeCategoryId;
  }
  if (activeSearch) {
    whereClause.OR = [
      { ticketNumber: { contains: activeSearch, mode: "insensitive" } },
      { title: { contains: activeSearch, mode: "insensitive" } },
    ];
  }

  const [groupedCounts, reports, districts, categories] = await Promise.all([
    prisma.report.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.report.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true } },
        district: { select: { id: true, name: true, code: true } },
        reporter: { select: { name: true } },
      },
    }),
    prisma.district.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const counts: StatusCounts = {
    ALL: 0,
    SUBMITTED: 0,
    VERIFIED: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    REJECTED: 0,
  };

  for (const row of groupedCounts) {
    counts[row.status] = row._count._all;
    counts.ALL += row._count._all;
  }

  const kpiCards = [
    {
      label: "Perlu Verifikasi",
      sublabel: "Status SUBMITTED",
      value: counts.SUBMITTED,
      icon: Inbox,
      iconClass: "text-zinc-600 bg-zinc-100 border-zinc-200",
      href: "/petugas/queue?status=SUBMITTED",
    },
    {
      label: "Siap Ditangani",
      sublabel: "Status VERIFIED",
      value: counts.VERIFIED,
      icon: ShieldCheck,
      iconClass: "text-sky-700 bg-sky-50 border-sky-200",
      href: "/petugas/queue?status=VERIFIED",
    },
    {
      label: "Sedang Dikerjakan",
      sublabel: "Status IN_PROGRESS",
      value: counts.IN_PROGRESS,
      icon: Wrench,
      iconClass: "text-amber-700 bg-amber-50 border-amber-200",
      href: "/petugas/queue?status=IN_PROGRESS",
    },
    {
      label: "Selesai Ditangani",
      sublabel: "Status RESOLVED",
      value: counts.RESOLVED,
      icon: CheckCircle2,
      iconClass: "text-emerald-700 bg-emerald-50 border-emerald-200",
      href: "/petugas/queue?status=RESOLVED",
    },
  ];

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[{ label: "Antrean Tugas Petugas" }]}
        headerAction={
          counts.SUBMITTED > 0 ? (
            <Link
              href="/petugas/queue?status=SUBMITTED"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100/80"
            >
              <span>Perlu Verifikasi</span>
              <span className="rounded-full bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-white">
                {counts.SUBMITTED}
              </span>
            </Link>
          ) : null
        }
      >
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Antrean Triase &amp; Penanganan Lapangan
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Verifikasi laporan warga masuk, perbarui progres lapangan, dan
              unggah bukti penyelesaian secara transaksional.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-zinc-500">
            Menampilkan {reports.length} dari {counts.ALL} total tiket
          </p>
        </div>

        {/* Top 4-Card KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpiCards.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                href={kpi.href}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
              >
                <Card className="transition-colors group-hover:border-zinc-300">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-zinc-500">
                          {kpi.label}
                        </p>
                        <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950">
                          {kpi.value}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-400">
                          {kpi.sublabel}
                        </p>
                      </div>
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${kpi.iconClass}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Main Queue Card */}
        <Card>
          <CardContent className="space-y-4 p-4 sm:p-5">
            <QueueFilters
              counts={counts}
              districts={districts}
              categories={categories}
              activeStatus={activeStatus}
              activeDistrictId={activeDistrictId}
              activeCategoryId={activeCategoryId}
              activeSearch={activeSearch}
            />

            {reports.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                  <Inbox className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Belum Ada Laporan di Antrean Ini
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
                  Tidak ditemukan tiket laporan yang cocok dengan filter status,
                  wilayah, kategori, atau kata kunci pencarian saat ini.
                </p>
                <Link href="/petugas/queue" className="mt-4">
                  <Button variant="outline" size="sm">
                    Reset Filter Antrean
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Desktop Queue Data Table */}
                <div className="hidden overflow-x-auto rounded-lg border border-zinc-200/80 md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                          Nomor Tiket
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                          Laporan &amp; Kategori
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                          Wilayah
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                          Status
                        </th>
                        <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                          Tanggal Masuk
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-zinc-500">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70 bg-white">
                      {reports.map((report) => (
                        <tr
                          key={report.id}
                          className="transition-colors hover:bg-zinc-100/60"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <span className="font-mono text-xs font-medium tabular-nums text-zinc-700">
                              {report.ticketNumber}
                            </span>
                          </td>
                          <td className="max-w-md px-4 py-3.5 align-middle">
                            <p className="line-clamp-1 font-medium text-zinc-950">
                              {report.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                              <Tag className="h-3 w-3 shrink-0 text-zinc-400" />
                              <span className="truncate">
                                {report.category.name}
                              </span>
                              <span className="text-zinc-300">•</span>
                              <span className="truncate">
                                {report.reporter.name}
                              </span>
                            </p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <span className="text-xs font-medium text-zinc-700">
                              {report.district.name}
                            </span>
                            <span className="ml-1.5 font-mono text-[11px] text-zinc-400">
                              {report.district.code}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                            <StatusBadge status={report.status} />
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 align-middle font-mono text-xs tabular-nums text-zinc-500">
                            {formatDateTimeWIB(report.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                            <Link href={`/petugas/laporan/${report.id}`}>
                              <Button variant="outline" size="sm">
                                <span>Tinjau &amp; Proses</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Action Cards */}
                <div className="space-y-3 md:hidden">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="rounded-lg border border-zinc-200/80 bg-white p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium tabular-nums text-zinc-600">
                          {report.ticketNumber}
                        </span>
                        <StatusBadge status={report.status} compact />
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold leading-snug text-zinc-950">
                          {report.title}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500">
                          <span className="inline-flex items-center gap-1">
                            <Tag className="h-3 w-3 text-zinc-400" />
                            {report.category.name}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-zinc-400" />
                            {report.district.name}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-zinc-200/80 pt-3">
                        <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                          {formatDateTimeWIB(report.createdAt)}
                        </span>
                        <Link href={`/petugas/laporan/${report.id}`}>
                          <Button variant="primary" size="sm">
                            <span>Tinjau &amp; Proses</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </React.Suspense>
  );
}
