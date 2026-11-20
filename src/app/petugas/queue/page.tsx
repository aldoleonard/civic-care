import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  CategoryDomain,
  PriorityLevel,
  Prisma,
  ReportStatus,
} from "@prisma/client";
import {
  Inbox,
  CheckCircle2,
  Activity,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { formatDateTimeWIB } from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/reports/status-badge";
import { DomainBadge } from "@/components/reports/domain-badge";
import { PriorityBadge } from "@/components/reports/priority-badge";
import { SLADeadlineBadge } from "@/components/reports/sla-deadline-badge";
import {
  QueueFilters,
  type StatusCounts,
} from "@/components/petugas/queue-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Antrean Kasus Lapangan | CivicCare Kabupaten Cirebon",
  description:
    "Workspace triase prioritas, target SLA, verifikasi, dan penyelesaian proyek surveilans penyakit Kabupaten Cirebon.",
};

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));
const VALID_PRIORITIES = new Set<string>(Object.values(PriorityLevel));
const VALID_DOMAINS = new Set<string>(Object.values(CategoryDomain));

interface PetugasQueuePageProps {
  searchParams: Promise<{
    status?: string;
    domain?: string;
    priority?: string;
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
  const rawDomain = resolvedParams.domain ?? "";
  const activeDomain: "" | CategoryDomain = VALID_DOMAINS.has(rawDomain)
    ? (rawDomain as CategoryDomain)
    : "";
  const rawPriority = resolvedParams.priority ?? "";
  const activePriority: "" | PriorityLevel = VALID_PRIORITIES.has(rawPriority)
    ? (rawPriority as PriorityLevel)
    : "";
  const activeDistrictId = resolvedParams.districtId?.trim() ?? "";
  const activeCategoryId = resolvedParams.categoryId?.trim() ?? "";
  const activeSearch = resolvedParams.q?.trim() ?? "";

  const whereClause: Prisma.ReportWhereInput = {};
  if (activeStatus !== "ALL") {
    whereClause.status = activeStatus;
  }
  if (activeDomain) {
    whereClause.category = { domain: activeDomain };
  }
  if (activePriority) {
    whereClause.priority = activePriority;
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

  const [groupedCounts, urgentActiveCount, reports, districts, categories] =
    await Promise.all([
      prisma.report.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.report.count({
        where: {
          status: { in: ["SUBMITTED", "VERIFIED", "IN_PROGRESS"] },
          priority: { in: ["CRITICAL", "HIGH"] },
        },
      }),
      prisma.report.findMany({
        where: whereClause,
        orderBy: [{ createdAt: "desc" }],
        include: {
          category: { select: { id: true, name: true, domain: true } },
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
        orderBy: [{ domain: "asc" }, { name: "asc" }],
        select: { id: true, name: true, domain: true },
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
      label: "Darurat / Tinggi Aktif",
      sublabel: "CRITICAL + HIGH",
      value: urgentActiveCount,
      icon: AlertTriangle,
      iconClass: "text-red-700 bg-red-50 border-red-200",
      href: "/petugas/queue?priority=CRITICAL",
    },
    {
      label: "Sedang Ditangani",
      sublabel: "Status IN_PROGRESS",
      value: counts.IN_PROGRESS,
      icon: Activity,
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
    <DashboardShell
      user={user}
      breadcrumbs={[{ label: "Antrean Kasus Lapangan" }]}
      headerAction={
        counts.SUBMITTED > 0 ? (
          <Link
            href="/petugas/queue?status=SUBMITTED"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 transition-colors hover:bg-zinc-100/80"
          >
            <span>Perlu Verifikasi</span>
            <span className="rounded-full bg-teal-700 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-white">
              {counts.SUBMITTED}
            </span>
          </Link>
        ) : null
      }
    >
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Antrean Triase &amp; Work Order Lapangan
          </h1>
          <p className="mt-1 text-base text-zinc-600">
            Tetapkan prioritas penanganan, target tenggat SLA, dan selesaikan
            proyek infrastruktur maupun surveilans kesehatan dengan bukti foto.
          </p>
        </div>
        <p className="font-mono text-xs font-semibold tabular-nums text-zinc-600 sm:text-sm">
          Menampilkan {reports.length} dari {counts.ALL} proyek
        </p>
      </div>

      {/* Responsive 2/4-Column KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E5E]"
            >
              <Card className="h-full transition-colors group-hover:border-[#0D6E5E]">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                        {kpi.label}
                      </p>
                      <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-4xl">
                        {kpi.value}
                      </p>
                      <p className="font-mono text-xs text-zinc-500">
                        {kpi.sublabel}
                      </p>
                    </div>
                    <div
                      className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border sm:flex ${kpi.iconClass}`}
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
          <React.Suspense fallback={null}>
            <QueueFilters
              counts={counts}
              districts={districts}
              categories={categories}
              activeStatus={activeStatus}
              activeDomain={activeDomain}
              activePriority={activePriority}
              activeDistrictId={activeDistrictId}
              activeCategoryId={activeCategoryId}
              activeSearch={activeSearch}
            />
          </React.Suspense>

          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-6 py-12 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                <Inbox className="h-5 w-5" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-950">
                Belum Ada Proyek di Antrean Ini
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
                Tidak ditemukan kasus yang cocok dengan filter status,
                prioritas, kecamatan, atau kata kunci pencarian saat ini.
              </p>
              <Link href="/petugas/queue" className="mt-4">
                <Button variant="outline" size="sm" className="min-h-10">
                  Reset Filter Antrean
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Official shadcn Table */}
              <div className="hidden overflow-x-auto rounded-lg border border-zinc-200 md:block">
                <Table>
                  <TableHeader className="bg-zinc-100/70">
                    <TableRow className="border-zinc-200 hover:bg-transparent">
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Nomor Tiket
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Judul, Domain &amp; Kategori
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Kecamatan
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Prioritas
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Target SLA
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Status
                      </TableHead>
                      <TableHead className="text-right text-xs font-medium text-zinc-500">
                        Aksi
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow
                        key={report.id}
                        className="border-zinc-200/70 hover:bg-zinc-50"
                      >
                        <TableCell className="whitespace-nowrap font-mono text-xs font-medium tabular-nums text-zinc-700">
                          {report.ticketNumber}
                          <p className="mt-0.5 text-[11px] font-normal text-zinc-400">
                            {formatDateTimeWIB(report.createdAt)}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="line-clamp-1 text-sm font-medium text-zinc-950">
                            {report.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                            <DomainBadge domain={report.category.domain} />
                            <span className="inline-flex items-center gap-1 truncate">
                              <Tag className="h-3 w-3 shrink-0 text-zinc-400" />
                              <span className="truncate">
                                {report.category.name}
                              </span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-zinc-700">
                          {report.district.name}
                          <span className="ml-1 font-mono text-[11px] text-zinc-400">
                            {report.district.code}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <PriorityBadge priority={report.priority} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <SLADeadlineBadge
                            targetDate={report.targetDate}
                            status={report.status}
                            resolvedAt={report.resolvedAt}
                          />
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <StatusBadge status={report.status} compact />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          <Link href={`/petugas/laporan/${report.id}`}>
                            <Button variant="outline" size="sm">
                              <span>Tinjau</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Stacked Field Action Cards (Zero Horizontal Overflow, 44px Touch Targets) */}
              <div className="space-y-3 md:hidden">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="space-y-3 rounded-lg border border-zinc-200 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-zinc-600">
                        {report.ticketNumber}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <PriorityBadge priority={report.priority} />
                        <StatusBadge status={report.status} compact />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-sm font-semibold leading-snug text-zinc-950">
                        {report.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500">
                        <DomainBadge domain={report.category.domain} />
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

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                      <SLADeadlineBadge
                        targetDate={report.targetDate}
                        status={report.status}
                        resolvedAt={report.resolvedAt}
                      />
                      <Link
                        href={`/petugas/laporan/${report.id}`}
                        className="w-full sm:w-auto"
                      >
                        <Button
                          variant="primary"
                          className="min-h-11 w-full sm:w-auto"
                        >
                          <span>Tinjau &amp; Proses</span>
                          <ArrowRight className="h-4 w-4" />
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
  );
}
