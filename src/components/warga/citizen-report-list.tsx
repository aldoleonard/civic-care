"use client";

import * as React from "react";
import Link from "next/link";
import type { CategoryDomain, PriorityLevel, ReportStatus } from "@prisma/client";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Inbox,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
  CATEGORY_DOMAIN_CONFIG,
  PRIORITY_LEVEL_CONFIG,
  REPORT_STATUS_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-meta";
import { Button } from "@/components/ui/button";
import { InlineDotList } from "@/components/ui/inline-dot-list";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface CitizenReportListItem {
  id: string;
  ticketNumber: string;
  title: string;
  status: ReportStatus;
  priority: PriorityLevel;
  categoryName: string;
  categoryDomain: CategoryDomain;
  districtName: string;
  targetDate: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

type StatusTab = "ALL" | "WAITING" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";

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

function formatShortDateID(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

function getSlaText(
  targetIso: string | null,
  status: ReportStatus,
  resolvedIso: string | null
): { label: string; detail: string | null; className: string } {
  if (!targetIso) {
    return {
      label: "Menunggu verifikasi",
      detail: null,
      className: "text-[#6B7671]",
    };
  }
  const dateLabel = formatShortDateID(targetIso);
  if (status === "RESOLVED" && resolvedIso) {
    const onTime =
      new Date(resolvedIso).getTime() <= new Date(targetIso).getTime();
    return {
      label: onTime ? "Tepat SLA" : "Lewat SLA",
      detail: dateLabel,
      className: onTime
        ? "font-semibold text-[#1B614B]"
        : "font-semibold text-[#B45309]",
    };
  }
  if (status === "REJECTED") {
    return { label: dateLabel, detail: null as string | null, className: "text-[#6B7671]" };
  }
  const diffHours =
    (new Date(targetIso).getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours < 0) {
    return {
      label: "Terlambat",
      detail: dateLabel,
      className: "font-semibold text-[#B91C1C]",
    };
  }
  return { label: dateLabel, detail: null as string | null, className: "font-medium text-[#18201D]" };
}

export function CitizenReportList({
  reports,
}: {
  reports: CitizenReportListItem[];
}) {
  const [activeTab, setActiveTab] = React.useState<StatusTab>("ALL");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);

  const counts = React.useMemo(() => {
    let waiting = 0;
    let inProgress = 0;
    let resolved = 0;
    let rejected = 0;
    for (const r of reports) {
      if (r.status === "SUBMITTED" || r.status === "VERIFIED") waiting += 1;
      else if (r.status === "IN_PROGRESS") inProgress += 1;
      else if (r.status === "RESOLVED") resolved += 1;
      else if (r.status === "REJECTED") rejected += 1;
    }
    return {
      ALL: reports.length,
      WAITING: waiting,
      IN_PROGRESS: inProgress,
      RESOLVED: resolved,
      REJECTED: rejected,
    };
  }, [reports]);

  const filteredReports = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (
        activeTab === "WAITING" &&
        r.status !== "SUBMITTED" &&
        r.status !== "VERIFIED"
      ) {
        return false;
      }
      if (
        activeTab !== "ALL" &&
        activeTab !== "WAITING" &&
        r.status !== activeTab
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${r.ticketNumber} ${r.title} ${r.categoryName} ${r.districtName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, activeTab, query]);

  React.useEffect(() => {
    setPage(1);
  }, [activeTab, query]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleReports = filteredReports.slice(startIdx, startIdx + PAGE_SIZE);
  const rangeStart = filteredReports.length === 0 ? 0 : startIdx + 1;
  const rangeEnd = Math.min(
    startIdx + visibleReports.length,
    filteredReports.length
  );

  const hasFilters = activeTab !== "ALL" || Boolean(query.trim());

  const tabs: Array<{ key: StatusTab; label: string }> = [
    { key: "ALL", label: "Semua" },
    { key: "WAITING", label: "Menunggu" },
    { key: "IN_PROGRESS", label: "Ditangani" },
    { key: "RESOLVED", label: "Selesai" },
    { key: "REJECTED", label: "Ditolak" },
  ];

  if (reports.length === 0) {
    return (
      <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
          <Inbox className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="font-display text-xl font-bold text-[#18201D]">
          Belum Ada Laporan Terkirim
        </h2>
        <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
          Temukan jalan rusak, lampu padam, atau indikasi DBD di sekitar Anda?
          Laporkan langsung lengkap dengan titik peta dan foto lapangan.
        </p>
        <Link href="/warga/lapor" className="mt-5">
          <Button variant="default" className="h-11 px-5 text-sm">
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Buat Laporan Pertama</span>
          </Button>
        </Link>
      </div>
    );
  }

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {rangeStart}-{rangeEnd}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredReports.length}
        </strong>{" "}
        laporan
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman laporan saya"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              aria-current={p === safePage ? "page" : undefined}
              className={cn(
                "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-semibold tabular-nums transition-colors",
                p === safePage
                  ? "bg-[#1B614B] text-white"
                  : "text-[#4A5550] hover:bg-[#F4F7F5] hover:text-[#18201D]"
              )}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#DCE4DF] bg-white px-3.5 text-sm font-semibold text-[#18201D] transition-colors hover:border-[#1B614B] hover:text-[#1B614B] disabled:cursor-not-allowed disabled:border-[#EEF2EF] disabled:bg-[#FAFBF9] disabled:text-[#9AA8A1]"
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );

  return (
    <section className="space-y-6">
      {/* Segmented Status Control + Search */}
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div
          role="tablist"
          aria-label="Filter Status Laporan Saya"
          className="civic-scrollbar-none flex w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DCE4DF] bg-[#F4F7F5] p-1 sm:w-fit sm:max-w-full"
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]",
                  isSelected
                    ? "bg-white font-semibold text-[#14362B] shadow-[0_1px_3px_rgba(14,38,30,0.10)]"
                    : "font-medium text-[#4A5550] hover:text-[#18201D]"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "text-xs font-semibold leading-none tabular-nums",
                    isSelected ? "text-[#1B614B]" : "text-[#6B7671]"
                  )}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center xl:min-w-[360px]">
          <div className="relative flex flex-1 items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4A5550]"
              aria-hidden="true"
            />
            <input
              type="text"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nomor tiket, judul, atau kecamatan..."
              className="squircle-md min-h-11 w-full border border-[#DCE4DF] bg-white py-2.5 pl-10 pr-10 text-base text-[#18201D] placeholder:text-[#4A5550]/75 transition-colors focus:border-[#1B614B] focus:outline-none focus:ring-1 focus:ring-[#1B614B] sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-[#4A5550] transition-colors hover:bg-[#F4F7F5] hover:text-[#18201D]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setActiveTab("ALL");
                setQuery("");
              }}
              className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-[#18201D]">
            Tidak Ada Laporan yang Cocok
          </p>
          <p className="mt-1 max-w-[42ch] text-sm text-[#4A5550]">
            Ubah tab status atau kata kunci pencarian untuk melihat laporan Anda
            lainnya.
          </p>
          <Button
            type="button"
            variant="default"
            onClick={() => {
              setActiveTab("ALL");
              setQuery("");
            }}
            className="mt-4 h-11 px-5 text-sm"
          >
            Tampilkan Semua Laporan
          </Button>
        </div>
      ) : (
        <>
          {/* Desktop Smooth iOS Squircle Table Card */}
          <div className="squircle-lg hidden overflow-hidden border border-[#DCE4DF] bg-white lg:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Tiket &amp; Tanggal</TableHead>
                  <TableHead>Laporan &amp; Layanan</TableHead>
                  <TableHead className="hidden 2xl:table-cell">Kecamatan</TableHead>
                  <TableHead>Prioritas</TableHead>
                  <TableHead>Target SLA</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleReports.map((report) => {
                  const statusCfg = REPORT_STATUS_CONFIG[report.status];
                  const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
                  const domainCfg = CATEGORY_DOMAIN_CONFIG[report.categoryDomain];
                  const sla = getSlaText(
                    report.targetDate,
                    report.status,
                    report.resolvedAt
                  );

                  return (
                    <TableRow key={report.id}>
                      <TableCell className="whitespace-nowrap">
                        <Link
                          href={`/warga/laporan/${report.id}`}
                          className="font-mono text-[13px] font-semibold tabular-nums text-[#14362B] hover:text-[#1B614B] hover:underline"
                        >
                          {report.ticketNumber}
                        </Link>
                        <p className="mt-0.5 text-xs tabular-nums text-[#6B7671]">
                          {formatDateTimeWIB(new Date(report.createdAt))}
                        </p>
                      </TableCell>

                      <TableCell className="max-w-[230px] xl:max-w-[270px]">
                        <Link
                          href={`/warga/laporan/${report.id}`}
                          className="line-clamp-1 font-semibold text-[#18201D] hover:text-[#1B614B]"
                        >
                          {report.title}
                        </Link>
                        <InlineDotList className="mt-1 text-xs text-[#4A5550]">
                          <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#18201D]">
                            <span
                              aria-hidden="true"
                              className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                              style={{
                                backgroundColor:
                                  DOMAIN_DOT_COLORS[report.categoryDomain],
                              }}
                            />
                            <span>{domainCfg.label}</span>
                          </span>
                          <span className="truncate">{report.categoryName}</span>
                          <span className="2xl:hidden">
                            {report.districtName.replace(/^Kecamatan\s+/i, "")}
                          </span>
                        </InlineDotList>
                      </TableCell>

                      <TableCell className="hidden whitespace-nowrap text-sm text-[#18201D] 2xl:table-cell">
                        {report.districtName.replace(/^Kecamatan\s+/i, "")}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#18201D]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                            style={{
                              backgroundColor:
                                PRIORITY_DOT_COLORS[report.priority],
                            }}
                          />
                          <span>{priorityCfg.label}</span>
                        </span>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm tabular-nums">
                        <span className={sla.className}>{sla.label}</span>
                        {sla.detail && (
                          <p className="mt-0.5 text-xs text-[#6B7671]">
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
                          href={`/warga/laporan/${report.id}`}
                          className="civic-link-underline-tight inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B] transition-colors hover:text-[#144B3A]"
                        >
                          <span>Detail</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {paginationBar}
          </div>

          {/* Mobile Smooth Squircle Card List */}
          <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white lg:hidden">
            <div className="divide-y divide-[#EEF2EF]">
              {visibleReports.map((report) => {
                const statusCfg = REPORT_STATUS_CONFIG[report.status];
                const priorityCfg = PRIORITY_LEVEL_CONFIG[report.priority];
                const sla = getSlaText(
                  report.targetDate,
                  report.status,
                  report.resolvedAt
                );

                return (
                  <div key={report.id} className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold tabular-nums text-[#14362B]">
                        {report.ticketNumber}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#18201D]">
                        <span
                          aria-hidden="true"
                          className="inline-block h-2 w-2 shrink-0 aspect-square rounded-full"
                          style={{ backgroundColor: statusCfg.hex }}
                        />
                        <span>{statusCfg.shortLabel}</span>
                      </span>
                    </div>

                    <div>
                      <Link
                        href={`/warga/laporan/${report.id}`}
                        className="text-base font-bold leading-snug text-[#18201D] hover:text-[#1B614B]"
                      >
                        {report.title}
                      </Link>
                      <InlineDotList className="mt-1 text-xs text-[#4A5550]">
                        <span>{report.categoryName}</span>
                        <span>{report.districtName}</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#18201D]">
                          <span
                            aria-hidden="true"
                            className="inline-block h-1.5 w-1.5 shrink-0 aspect-square rounded-full"
                            style={{
                              backgroundColor:
                                PRIORITY_DOT_COLORS[report.priority],
                            }}
                          />
                          <span>{priorityCfg.label}</span>
                        </span>
                      </InlineDotList>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className={cn("text-xs tabular-nums", sla.className)}>
                        SLA: {sla.label}
                        {sla.detail ? ` (${sla.detail})` : ""}
                      </span>
                      <Link
                        href={`/warga/laporan/${report.id}`}
                        className="civic-link-underline-tight inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B614B]"
                      >
                        <span>Lihat Progres</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
  );
}
