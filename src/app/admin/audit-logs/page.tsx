import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { AuditEntityType, Prisma, Role } from "@prisma/client";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ScrollText,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  AUDIT_ENTITY_CONFIG,
  ROLE_BADGE_CONFIG,
  getAuditMasterTargetInfo,
  getAuditStateDisplay,
  formatDateTimeWIB,
} from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  AuditLogFilters,
  type AuditEntityCounts,
} from "@/components/admin/audit-log-filters";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Log Audit Keamanan",
  description:
    "Catatan kronologis permanen seluruh aktivitas laporan, buletin resmi, dan pembaruan data master Civic Care Kabupaten Cirebon.",
};

const PAGE_SIZE = 10;
const VALID_ENTITY_TYPES = new Set<string>(Object.values(AuditEntityType));
const VALID_ROLES = new Set<string>(Object.values(Role));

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

interface AdminAuditLogsPageProps {
  searchParams: Promise<{
    q?: string;
    entityType?: string;
    role?: string;
    page?: string;
  }>;
}

function formatShortName(raw: string): string {
  return raw.replace(/\s*\([^)]*\)\s*/g, "").trim() || raw;
}

function buildPageHref(
  params: { q: string; entityType: string; role: string },
  page: number
): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.entityType) sp.set("entityType", params.entityType);
  if (params.role) sp.set("role", params.role);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/admin/audit-logs?${qs}` : "/admin/audit-logs";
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

export default async function AdminAuditLogsPage({
  searchParams,
}: AdminAuditLogsPageProps) {
  const user = await requireRole(["ADMIN"]);
  const resolved = await searchParams;

  const activeSearch = resolved.q?.trim() ?? "";
  const activeEntityType =
    resolved.entityType && VALID_ENTITY_TYPES.has(resolved.entityType)
      ? resolved.entityType
      : "";
  const activeRole =
    resolved.role && VALID_ROLES.has(resolved.role) ? resolved.role : "";
  const parsedPage = Number.parseInt(resolved.page ?? "1", 10);
  const requestedPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const whereClause: Prisma.AuditLogWhereInput = {};
  if (activeEntityType) {
    whereClause.entityType = activeEntityType as AuditEntityType;
  }
  if (activeRole) {
    whereClause.actor = { role: activeRole as Role };
  }
  if (activeSearch) {
    whereClause.OR = [
      { note: { contains: activeSearch, mode: "insensitive" } },
      { action: { contains: activeSearch, mode: "insensitive" } },
      {
        report: {
          ticketNumber: { contains: activeSearch, mode: "insensitive" },
        },
      },
      {
        blogPost: {
          slug: { contains: activeSearch, mode: "insensitive" },
        },
      },
    ];
  }

  const [groupedByEntity, filteredTotal] = await Promise.all([
    prisma.auditLog.groupBy({
      by: ["entityType"],
      _count: { _all: true },
    }),
    prisma.auditLog.count({ where: whereClause }),
  ]);

  const counts: AuditEntityCounts = {
    ALL: 0,
    REPORT: 0,
    BLOG_POST: 0,
    MASTER_DATA: 0,
  };
  for (const row of groupedByEntity) {
    counts[row.entityType] = row._count._all;
    counts.ALL += row._count._all;
  }

  const totalPages = Math.max(1, Math.ceil(filteredTotal / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const logs = await prisma.auditLog.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      actor: { select: { name: true, role: true } },
      report: { select: { id: true, ticketNumber: true, title: true } },
      blogPost: { select: { id: true, slug: true, title: true } },
    },
  });

  const startRow =
    filteredTotal === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endRow = Math.min(currentPage * PAGE_SIZE, filteredTotal);
  const pageItems = getVisiblePages(currentPage, totalPages);
  const filterState = {
    q: activeSearch,
    entityType: activeEntityType,
    role: activeRole,
  };

  const paginationBar = (
    <div className="flex flex-col items-center justify-between gap-4 border-t border-[#EEF2EF] bg-white px-5 py-4 sm:flex-row sm:px-6">
      <p className="text-sm tabular-nums text-[#4A5550]">
        Menampilkan{" "}
        <strong className="font-semibold text-[#18201D]">
          {startRow}-{endRow}
        </strong>{" "}
        dari{" "}
        <strong className="font-semibold text-[#18201D]">
          {filteredTotal}
        </strong>{" "}
        catatan
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman audit log"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {currentPage > 1 ? (
            <Link
              href={buildPageHref(filterState, currentPage - 1)}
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
                href={buildPageHref(filterState, item)}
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
              href={buildPageHref(filterState, currentPage + 1)}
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
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Log Audit Keamanan" },
        ]}
      >
        <div className="space-y-8">
          {/* Direct-to-Work Page Heading (No Repetitive 4-Column Stat Strip) */}
          <div className="flex flex-col justify-between gap-4 border-b border-[#DCE4DF] pb-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-4xl">
                Log Audit Keamanan
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-[1.6] text-[#4A5550] sm:gap-x-2 sm:text-base sm:leading-[1.6]">
                <span className="tabular-nums">{counts.ALL} catatan</span>
                <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
                  ·
                </span>
                <span className="tabular-nums">{counts.REPORT} laporan</span>
                <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
                  ·
                </span>
                <span className="tabular-nums">{counts.BLOG_POST} buletin</span>
                <span aria-hidden="true" className="hidden text-[#9AA8A1] sm:inline">
                  ·
                </span>
                <span className="tabular-nums">
                  {counts.MASTER_DATA} data master
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#14362B]">
                <ShieldCheck
                  className="h-4 w-4 text-[#1B614B]"
                  aria-hidden="true"
                />
                <span>Catatan Permanen</span>
              </div>
              <a
                href={buildPageHref(filterState, 1).replace(
                  "/admin/audit-logs",
                  "/api/export/audit-logs"
                )}
                className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#DCE4DF] bg-white px-5 text-sm font-semibold text-[#0E261E] transition-colors duration-150 hover:border-[#C5D6CC] hover:bg-[#E7EFEA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Ekspor CSV</span>
              </a>
            </div>
          </div>

          {/* Filter Bar + Smooth iOS Squircle Audit Table */}
          <section className="space-y-6">
            <AuditLogFilters
              counts={counts}
              activeSearch={activeSearch}
              activeEntityType={activeEntityType}
              activeRole={activeRole}
            />

            {logs.length === 0 ? (
              <div className="squircle-lg flex flex-col items-center justify-center border border-dashed border-[#DCE4DF] bg-[#F8FAF8] px-6 py-16 text-center">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#4A5550] ring-1 ring-[#DCE4DF]">
                  <ScrollText className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl font-bold text-[#18201D]">
                  Tidak Ada Catatan Audit yang Cocok
                </h2>
                <p className="mt-1.5 max-w-[44ch] text-sm leading-[1.6] text-[#4A5550]">
                  Ubah filter tipe aktivitas, peran aktor, atau kata kunci
                  pencarian untuk melihat catatan lainnya.
                </p>
                <Link href="/admin/audit-logs" className="mt-5">
                  <Button variant="default" className="min-h-11 px-5 text-sm">
                    Reset Filter Audit
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Desktop Smooth iOS Squircle Audit Table (Zero Badge Soup) */}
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
                      {logs.map((log) => {
                        const prevCfg = log.previousState
                          ? getAuditStateDisplay(log.previousState)
                          : null;
                        const nextCfg = getAuditStateDisplay(log.newState);
                        const roleCfg = ROLE_BADGE_CONFIG[log.actor.role];
                        const entityCfg = AUDIT_ENTITY_CONFIG[log.entityType];
                        const masterTarget = getAuditMasterTargetInfo(log.action);
                        const nextDot =
                          STATE_DOT_COLORS[log.newState] ?? nextCfg.hex;

                        return (
                          <TableRow key={log.id}>
                            <TableCell className="whitespace-nowrap text-sm tabular-nums text-[#4A5550]">
                              {formatDateTimeWIB(log.createdAt)}
                            </TableCell>

                            <TableCell className="max-w-xs">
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
                                {log.report ? (
                                  <Link
                                    href={`/petugas/laporan/${log.report.id}`}
                                    className="font-mono text-[13px] font-semibold tabular-nums text-[#1B614B] hover:underline"
                                  >
                                    {log.report.ticketNumber}
                                  </Link>
                                ) : log.blogPost ? (
                                  <Link
                                    href={`/admin/blog/${log.blogPost.id}/edit`}
                                    className="truncate text-sm font-semibold text-[#1B614B] hover:underline"
                                  >
                                    /{log.blogPost.slug.slice(0, 22)}
                                  </Link>
                                ) : masterTarget.href ? (
                                  <Link
                                    href={masterTarget.href}
                                    className="text-sm font-semibold text-[#1B614B] hover:underline"
                                  >
                                    {masterTarget.label}
                                  </Link>
                                ) : (
                                  <span className="text-sm font-semibold text-[#18201D]">
                                    {masterTarget.label}
                                  </span>
                                )}
                              </div>
                              {(log.report?.title || log.blogPost?.title) && (
                                <p className="mt-0.5 line-clamp-1 text-sm text-[#6B7671]">
                                  {log.report?.title ?? log.blogPost?.title}
                                </p>
                              )}
                            </TableCell>

                            <TableCell className="whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <span className="font-semibold text-[#18201D]">
                                  {formatShortName(log.actor.name)}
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
                                ) : (
                                  <>
                                    <span className="text-[#6B7671]">Baru</span>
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
                              </div>
                            </TableCell>

                            <TableCell className="max-w-md text-sm leading-[1.55] text-[#4A5550]">
                              <p className="line-clamp-2">{log.note}</p>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>

                  {paginationBar}
                </div>

                {/* Mobile Smooth iOS Squircle List */}
                <div className="squircle-lg overflow-hidden border border-[#DCE4DF] bg-white md:hidden">
                  <div className="divide-y divide-[#EEF2EF] px-5">
                    {logs.map((log) => {
                      const prevCfg = log.previousState
                        ? getAuditStateDisplay(log.previousState)
                        : null;
                      const nextCfg = getAuditStateDisplay(log.newState);
                      const roleCfg = ROLE_BADGE_CONFIG[log.actor.role];
                      const entityCfg = AUDIT_ENTITY_CONFIG[log.entityType];
                      const masterTarget = getAuditMasterTargetInfo(log.action);
                      const nextDot =
                        STATE_DOT_COLORS[log.newState] ?? nextCfg.hex;

                      return (
                        <div key={log.id} className="space-y-2.5 py-5 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-[#4A5550]">
                              {entityCfg.label}
                            </span>
                            <span className="tabular-nums text-[#4A5550]">
                              {formatDateTimeWIB(log.createdAt)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {log.report ? (
                              <Link
                                href={`/petugas/laporan/${log.report.id}`}
                                className="font-mono text-[13px] font-semibold text-[#1B614B] hover:underline"
                              >
                                {log.report.ticketNumber}
                              </Link>
                            ) : log.blogPost ? (
                              <Link
                                href={`/admin/blog/${log.blogPost.id}/edit`}
                                className="font-semibold text-[#1B614B] hover:underline"
                              >
                                /{log.blogPost.slug}
                              </Link>
                            ) : masterTarget.href ? (
                              <Link
                                href={masterTarget.href}
                                className="font-semibold text-[#1B614B] hover:underline"
                              >
                                {masterTarget.label}
                              </Link>
                            ) : (
                              <span className="font-semibold text-[#18201D]">
                                {masterTarget.label}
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

                          <p className="leading-[1.55] text-[#4A5550]">
                            {log.note}
                          </p>

                          <p className="flex flex-wrap items-center gap-2 text-sm text-[#4A5550]">
                            <strong className="font-semibold text-[#18201D]">
                              {formatShortName(log.actor.name)}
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

                  {paginationBar}
                </div>
              </>
            )}
          </section>
        </div>
      </DashboardShell>
    </React.Suspense>
  );
}
