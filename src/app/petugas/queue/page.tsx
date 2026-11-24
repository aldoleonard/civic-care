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
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Download,
  Inbox,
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
import {
  QueueFilters,
  type StatusCounts,
} from "@/components/petugas/queue-filters";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Antrean Laporan",
  description:
    "Workspace triase prioritas, target SLA, verifikasi, dan penyelesaian laporan infrastruktur serta kesehatan Kabupaten Cirebon.",
};

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));
const VALID_PRIORITIES = new Set<string>(Object.values(PriorityLevel));
const VALID_DOMAINS = new Set<string>(Object.values(CategoryDomain));
const VALID_SLA_FILTERS = new Set<string>(["BREACHED", "DUE_SOON"]);
const PAGE_SIZE = 10;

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

interface PetugasQueuePageProps {
  searchParams: Promise<{
    status?: string;
    domain?: string;
    priority?: string;
    sla?: string;
    districtId?: string;
    categoryId?: string;
    q?: string;
    page?: string;
  }>;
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
): { label: string; detail: string | null; toneClass: string } {
  if (!targetDate) {
    return {
      label: "Belum ditetapkan",
      detail: null,
      toneClass: "text-[#6B7671]",
    };
  }

  const dateLabel = formatShortDateID(targetDate);

  if (status === "RESOLVED" && resolvedAt) {
    const onTime = resolvedAt.getTime() <= targetDate.getTime();
    return {
      label: onTime ? "Tepat SLA" : "Lewat SLA",
      detail: dateLabel,
      toneClass: onTime
        ? "font-semibold text-[#1B614B]"
        : "font-semibold text-[#B45309]",
    };
  }

  if (status === "REJECTED") {
    return {
      label: dateLabel,
      detail: null,
      toneClass: "text-[#6B7671]",
    };
  }

  const diffHours = (targetDate.getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours < 0) {
    return {
      label: "Terlambat",
      detail: dateLabel,
      toneClass: "font-semibold text-[#B91C1C]",
    };
  }
  if (diffHours <= 24) {
    return {
      label: "Tenggat dekat",
      detail: dateLabel,
      toneClass: "font-semibold text-[#B45309]",
    };
  }

  return {
    label: dateLabel,
    detail: null,
    toneClass: "font-medium text-[#18201D]",
  };
}

function buildQueuePageHref(
  params: {
    status: "ALL" | ReportStatus;
    domain: "" | CategoryDomain;
    priority: "" | PriorityLevel;
    sla: "" | "BREACHED" | "DUE_SOON";
    districtId: string;
    categoryId: string;
    q: string;
  },
  targetPage: number
): string {
  const qs = new URLSearchParams();
  if (params.status !== "ALL") qs.set("status", params.status);
  if (params.domain) qs.set("domain", params.domain);
  if (params.priority) qs.set("priority", params.priority);
  if (params.sla) qs.set("sla", params.sla);
  if (params.districtId) qs.set("districtId", params.districtId);
  if (params.categoryId) qs.set("categoryId", params.categoryId);
  if (params.q) qs.set("q", params.q);
  if (targetPage > 1) qs.set("page", String(targetPage));
  const encoded = qs.toString();
  return encoded ? `/petugas/queue?${encoded}` : "/petugas/queue";
}

function getVisiblePages(current: number, total: number): Array<number | "gap"> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "gap"> = [1];
  if (current > 3) pages.push("gap");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push("gap");
  pages.push(total);
  return pages;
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
  const rawSla = resolvedParams.sla ?? "";
  const activeSla: "" | "BREACHED" | "DUE_SOON" = VALID_SLA_FILTERS.has(rawSla)
    ? (rawSla as "BREACHED" | "DUE_SOON")
    : "";
  const activeDistrictId = resolvedParams.districtId?.trim() ?? "";
  const activeCategoryId = resolvedParams.categoryId?.trim() ?? "";
  const activeSearch = resolvedParams.q?.trim() ?? "";
  const parsedPage = Number.parseInt(resolvedParams.page ?? "1", 10);
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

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
  if (activeSla) {
    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    if (activeStatus === "ALL") {
      whereClause.status = { in: ["SUBMITTED", "VERIFIED", "IN_PROGRESS"] };
    }
    whereClause.targetDate =
      activeSla === "BREACHED"
        ? { lt: now }
        : { gte: now, lte: in24Hours };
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

  const [groupedCounts, urgentActiveCount, filteredTotal, districts, categories] =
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
      prisma.report.count({
        where: whereClause,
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

  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const reports = await prisma.report.findMany({
    where: whereClause,
    orderBy: [{ createdAt: "desc" }],
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      category: { select: { id: true, name: true, domain: true } },
      district: { select: { id: true, name: true, code: true } },
      reporter: { select: { name: true } },
      _count: { select: { supports: true } },
    },
  });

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

  const filterState = {
    status: activeStatus,
    domain: activeDomain,
    priority: activePriority,
    sla: activeSla,
    districtId: activeDistrictId,
    categoryId: activeCategoryId,
    q: activeSearch,
  };

  const rangeStart = filteredTotal === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredTotal);
  const pageItems = getVisiblePages(currentPage, totalPages);

  const kpiCards = [
    {
      label: "Perlu Verifikasi",
      sublabel: "Menunggu pemeriksaan awal",
      value: counts.SUBMITTED,
      dotColor: "#64748B",
      valueClass: "text-[#18201D]",
      href: "/petugas/queue?status=SUBMITTED",
    },
    {
      label: "Darurat & Tinggi",
      sublabel: "Perlu tindakan cepat",
      value: urgentActiveCount,
      dotColor: "#DC2626",
      valueClass: "text-[#B91C1C]",
      href: "/petugas/queue?priority=CRITICAL",
    },
    {
      label: "Sedang Ditangani",
      sublabel: "Tim aktif di lapangan",
      value: counts.IN_PROGRESS,
      dotColor: "#D97706",
      valueClass: "text-[#18201D]",
      href: "/petugas/queue?status=IN_PROGRESS",
    },
    {
      label: "Selesai Ditangani",
      sublabel: "Tuntas dengan bukti foto",
      value: counts.RESOLVED,
      dotColor: "#1B614B",
      valueClass: "text-[#1B614B]",
      href: "/petugas/queue?status=RESOLVED",
    },
  ];

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {rangeStart}-{rangeEnd}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredTotal}
        </strong>{" "}
        laporan
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman antrean"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {currentPage > 1 ? (
            <Link
              href={buildQueuePageHref(filterState, currentPage - 1)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-[#EEF2EF] bg-[#FAFBF9] px-3.5 text-sm font-medium text-[#9AA8A1]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </span>
          )}

          {pageItems.map((item, idx) =>
            item === "gap" ? (
              <span
                key={`gap-${idx}`}
                aria-hidden="true"
                className="px-2 text-sm text-[#6B7671]"
              >
                ...
              </span>
            ) : (
              <Link
                key={item}
                href={buildQueuePageHref(filterState, item)}
                aria-current={item === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors",
                  item === currentPage
                    ? "bg-[#1B614B] text-white"
                    : "text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D]"
                )}
              >
                {item}
              </Link>
            )
          )}

          {currentPage < totalPages ? (
            <Link
              href={buildQueuePageHref(filterState, currentPage + 1)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B]"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex min-h-10 cursor-not-allowed items-center gap-1.5 rounded-full border border-[#EEF2EF] bg-[#FAFBF9] px-3.5 text-sm font-medium text-[#9AA8A1]"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
        </nav>
      )}
    </div>
  );

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[{ label: "Antrean Laporan" }]}
    >
      <div className="space-y-10">
        {/* Page Heading (Mirrors Ringkasan Surveilans Rhythm & Signature Primary Pill CTA) */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
              Antrean Penanganan Lapangan
            </h1>
            <p className="mt-2 max-w-[58ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
              Verifikasi aduan, kunci SLA, dan pantau tim lapangan.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center lg:shrink-0">
            <a
              href={buildQueuePageHref(filterState, 1).replace(
                "/petugas/queue",
                "/api/export/reports"
              )}
              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#DCE4DF] bg-white px-5 text-sm font-semibold text-[#0E261E] transition-colors duration-150 hover:border-[#C5D6CC] hover:bg-[#E7EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor CSV</span>
            </a>

            {counts.SUBMITTED > 0 ? (
              <Link
                href="/petugas/queue?status=SUBMITTED"
                className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#1B614B] py-1.5 pl-5 pr-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
              >
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
                <span>Perlu Verifikasi</span>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#14362B] px-2 text-xs font-bold leading-none tabular-nums text-white">
                  {counts.SUBMITTED}
                </span>
              </Link>
            ) : null}
          </div>
        </div>

        {/* Section 1: Open Editorial 4-Column Stat Strip (Consistent with Ringkasan) */}
        <section
          aria-label="Ringkasan Antrean"
          className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 xl:grid-cols-4"
        >
          {kpiCards.map((kpi, idx) => (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={cn(
                "group flex flex-col justify-between gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:gap-2",
                idx > 0 && "xl:border-l xl:border-[#DCE4DF] xl:pl-8"
              )}
            >
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: kpi.dotColor }}
                />
                <span>{kpi.label}</span>
              </p>
              <p
                className={cn(
                  "font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight transition-colors group-hover:text-[#1B614B] sm:text-3xl xl:text-4xl",
                  kpi.valueClass
                )}
              >
                {kpi.value}
              </p>
              <p className="text-xs text-[#4A5550] sm:text-sm">{kpi.sublabel}</p>
            </Link>
          ))}
        </section>

        {/* Section 2: Filter Controls + iOS Squircle Table Card with Pagination */}
        <section className="space-y-6">
          <React.Suspense fallback={null}>
            <QueueFilters
              counts={counts}
              districts={districts}
              categories={categories}
              activeStatus={activeStatus}
              activeDomain={activeDomain}
              activePriority={activePriority}
              activeSla={activeSla}
              activeDistrictId={activeDistrictId}
              activeCategoryId={activeCategoryId}
              activeSearch={activeSearch}
            />
          </React.Suspense>

          {reports.length === 0 ? (
            <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
                <Inbox className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-bold text-[#18201D]">
                Belum Ada Laporan di Antrean Ini
              </h2>
              <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
                Tidak ada laporan yang cocok dengan filter status, prioritas,
                kecamatan, atau kata kunci pencarian saat ini.
              </p>
              <Link href="/petugas/queue" className="mt-5">
                <Button variant="default" size="default" className="min-h-11">
                  Reset Filter Antrean
                </Button>
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop Smooth iOS Squircle Table Card (Zero Badge Soup) */}
              <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Tiket &amp; Waktu</TableHead>
                      <TableHead>Laporan &amp; Kategori</TableHead>
                      <TableHead>Kecamatan</TableHead>
                      <TableHead>Prioritas</TableHead>
                      <TableHead>Target SLA</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => {
                      const domainCfg =
                        CATEGORY_DOMAIN_CONFIG[report.category.domain];
                      const domainDot =
                        DOMAIN_DOT_COLORS[report.category.domain];
                      const priorityCfg =
                        PRIORITY_LEVEL_CONFIG[report.priority];
                      const priorityDot = PRIORITY_DOT_COLORS[report.priority];
                      const statusCfg = REPORT_STATUS_CONFIG[report.status];
                      const sla = getSlaSummary(
                        report.targetDate,
                        report.status,
                        report.resolvedAt
                      );
                      const shortDistrict = report.district.name.replace(
                        /^Kecamatan\s+/i,
                        ""
                      );

                      return (
                        <TableRow key={report.id}>
                          <TableCell className="whitespace-nowrap">
                            <Link
                              href={`/petugas/laporan/${report.id}`}
                              className="font-mono text-[13px] font-semibold tabular-nums text-[#1B614B] hover:underline"
                            >
                              {report.ticketNumber}
                            </Link>
                            <p className="mt-0.5 text-sm tabular-nums text-[#4A5550]">
                              {formatDateTimeWIB(report.createdAt)}
                            </p>
                          </TableCell>

                          <TableCell className="max-w-md">
                            <Link
                              href={`/petugas/laporan/${report.id}`}
                              className="line-clamp-1 text-sm font-semibold text-[#18201D] transition-colors hover:text-[#1B614B]"
                            >
                              {report.title}
                            </Link>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                              <span className="inline-flex items-center gap-1.5 font-medium text-[#18201D]">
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
                              <span className="truncate">
                                {report.category.name}
                              </span>
                              {report._count.supports > 0 && (
                                <>
                                  <span
                                    aria-hidden="true"
                                    className="text-[#9AA8A1]"
                                  >
                                    ·
                                  </span>
                                  <span className="font-semibold tabular-nums text-[#1B614B]">
                                    +{report._count.supports} terdampak
                                  </span>
                                </>
                              )}
                            </div>
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-sm text-[#18201D]">
                            {shortDistrict}
                          </TableCell>

                          <TableCell className="whitespace-nowrap">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                style={{ backgroundColor: priorityDot }}
                              />
                              <span>{priorityCfg.label}</span>
                            </span>
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-sm tabular-nums">
                            <span className={sla.toneClass}>{sla.label}</span>
                            {sla.detail && (
                              <p className="mt-0.5 text-sm text-[#4A5550]">
                                {sla.detail}
                              </p>
                            )}
                          </TableCell>

                          <TableCell className="whitespace-nowrap">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                              <span
                                aria-hidden="true"
                                className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                                style={{ backgroundColor: statusCfg.hex }}
                              />
                              <span>{statusCfg.shortLabel}</span>
                            </span>
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-right">
                            <Link
                              href={`/petugas/laporan/${report.id}`}
                              className="civic-link-underline-tight inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#1B614B] hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
                            >
                              <span>Tinjau</span>
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </Link>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {paginationBar}
              </div>

              {/* Mobile Smooth iOS Squircle Card List + Pagination */}
              <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white md:hidden">
                <div className="divide-y divide-[#EEF2EF] px-5">
                  {reports.map((report) => {
                    const domainCfg =
                      CATEGORY_DOMAIN_CONFIG[report.category.domain];
                    const domainDot = DOMAIN_DOT_COLORS[report.category.domain];
                    const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
                    const priorityDot = PRIORITY_DOT_COLORS[report.priority];
                    const statusCfg = REPORT_STATUS_CONFIG[report.status];
                    const sla = getSlaSummary(
                      report.targetDate,
                      report.status,
                      report.resolvedAt
                    );
                    const shortDistrict = report.district.name.replace(
                      /^Kecamatan\s+/i,
                      ""
                    );

                    return (
                      <div key={report.id} className="space-y-3 py-5 text-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Link
                            href={`/petugas/laporan/${report.id}`}
                            className="font-mono text-[13px] font-semibold tabular-nums text-[#1B614B]"
                          >
                            {report.ticketNumber}
                          </Link>
                          <div className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: statusCfg.hex }}
                            />
                            <span>{statusCfg.shortLabel}</span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Link
                            href={`/petugas/laporan/${report.id}`}
                            className="block text-base font-bold leading-snug text-[#18201D]"
                          >
                            {report.title}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[#18201D]">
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
                            <span>{shortDistrict}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                          <span className="inline-flex items-center gap-2 font-semibold text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{ backgroundColor: priorityDot }}
                            />
                            <span>Prioritas {priorityCfg.label}</span>
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-2 tabular-nums",
                              sla.toneClass
                            )}
                          >
                            <span>{sla.label}</span>
                            {sla.detail && (
                              <>
                                <span
                                  aria-hidden="true"
                                  className="text-[#9AA8A1]"
                                >
                                  ·
                                </span>
                                <span className="font-normal text-[#4A5550]">
                                  {sla.detail}
                                </span>
                              </>
                            )}
                          </span>
                        </div>

                        <div className="pt-1">
                          <Link
                            href={`/petugas/laporan/${report.id}`}
                            className="block"
                          >
                            <Button
                              variant="default"
                              className="min-h-11 w-full"
                            >
                              <span>Tinjau &amp; Proses</span>
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {paginationBar}
              </div>
            </>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
