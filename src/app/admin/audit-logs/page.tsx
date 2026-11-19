import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Prisma, ReportStatus, Role } from "@prisma/client";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  ScrollText,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import {
  REPORT_STATUS_CONFIG,
  ROLE_BADGE_CONFIG,
  formatDateTimeWIB,
} from "@/lib/status-config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuditLogFilters } from "@/components/admin/audit-log-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Global Immutable Audit Log | CivicCare Admin",
  description:
    "Buku besar catatan audit global CivicCare yang bersifat read-only dan transaksional.",
};

const PAGE_SIZE = 15;
const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));
const VALID_ROLES = new Set<string>(Object.values(Role));

interface AdminAuditLogsPageProps {
  searchParams: Promise<{
    q?: string;
    status?: string;
    role?: string;
    page?: string;
  }>;
}

function buildPageHref(
  params: { q: string; status: string; role: string },
  page: number
): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.status) sp.set("status", params.status);
  if (params.role) sp.set("role", params.role);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/admin/audit-logs?${qs}` : "/admin/audit-logs";
}

export default async function AdminAuditLogsPage({
  searchParams,
}: AdminAuditLogsPageProps) {
  const user = await requireRole(["ADMIN"]);
  const resolved = await searchParams;

  const activeSearch = resolved.q?.trim() ?? "";
  const activeStatus =
    resolved.status && VALID_STATUSES.has(resolved.status)
      ? resolved.status
      : "";
  const activeRole =
    resolved.role && VALID_ROLES.has(resolved.role) ? resolved.role : "";
  const parsedPage = Number.parseInt(resolved.page ?? "1", 10);
  const currentPage =
    Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const whereClause: Prisma.AuditLogWhereInput = {};
  if (activeStatus) {
    whereClause.newStatus = activeStatus as ReportStatus;
  }
  if (activeRole) {
    whereClause.actor = { role: activeRole as Role };
  }
  if (activeSearch) {
    whereClause.OR = [
      { note: { contains: activeSearch, mode: "insensitive" } },
      {
        report: {
          ticketNumber: { contains: activeSearch, mode: "insensitive" },
        },
      },
    ];
  }

  const [totalCount, logs] = await Promise.all([
    prisma.auditLog.count({ where: whereClause }),
    prisma.auditLog.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        actor: { select: { name: true, role: true } },
        report: { select: { id: true, ticketNumber: true, title: true } },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const startRow = totalCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endRow = Math.min(currentPage * PAGE_SIZE, totalCount);

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Audit Log Global" },
        ]}
        headerAction={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-700">
            <Lock className="h-3 w-3 text-zinc-500" />
            IMMUTABLE LEDGER • READ-ONLY
          </span>
        }
      >
        {/* Header */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-zinc-700">
                <Lock className="h-3 w-3 text-zinc-500" />
                IMMUTABLE LEDGER • READ-ONLY
              </span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Buku Besar Audit Sistem (Audit Trail)
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Catatan kronologis permanen seluruh pembuatan tiket dan transisi
              status FSM untuk transparansi dan tata kelola layanan publik.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-zinc-500">
            Total {totalCount} catatan audit
          </p>
        </div>

        <Card>
          <CardContent className="space-y-4 p-4 sm:p-5">
            <AuditLogFilters
              activeSearch={activeSearch}
              activeStatus={activeStatus}
              activeRole={activeRole}
            />

            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                  <ScrollText className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Tidak Ada Catatan Audit yang Cocok
                </h3>
                <p className="mt-1 max-w-sm text-xs text-zinc-500">
                  Coba ubah filter status, peran aktor, atau kata kunci
                  pencarian untuk melihat catatan audit lainnya.
                </p>
                <Link href="/admin/audit-logs" className="mt-4">
                  <Button variant="outline" size="sm">
                    Reset Filter
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-lg border border-zinc-200/80">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80 text-zinc-500">
                        <th className="px-4 py-3 font-medium">Waktu</th>
                        <th className="px-4 py-3 font-medium">Nomor Tiket</th>
                        <th className="px-4 py-3 font-medium">
                          Aktor &amp; Role
                        </th>
                        <th className="px-4 py-3 font-medium">
                          Transisi Status
                        </th>
                        <th className="px-4 py-3 font-medium">Catatan Resmi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200/70 bg-white">
                      {logs.map((log) => {
                        const prevCfg = log.previousStatus
                          ? REPORT_STATUS_CONFIG[log.previousStatus]
                          : null;
                        const nextCfg = REPORT_STATUS_CONFIG[log.newStatus];
                        const roleCfg = ROLE_BADGE_CONFIG[log.actor.role];

                        return (
                          <tr
                            key={log.id}
                            className="transition-colors hover:bg-zinc-50/70"
                          >
                            <td className="whitespace-nowrap px-4 py-3.5 align-top font-mono text-[11px] tabular-nums text-zinc-500">
                              {formatDateTimeWIB(log.createdAt)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 align-top">
                              <Link
                                href={`/petugas/laporan/${log.report.id}`}
                                className="font-mono font-semibold tabular-nums text-blue-600 hover:underline"
                              >
                                {log.report.ticketNumber}
                              </Link>
                              <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-zinc-500">
                                {log.report.title}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 align-top">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-zinc-900">
                                  {log.actor.name}
                                </span>
                                <span
                                  className={`inline-flex rounded-full border px-2 py-0 text-[10px] font-medium ${roleCfg.badgeClass}`}
                                >
                                  {roleCfg.label}
                                </span>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 align-top">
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
                                ) : (
                                  <span className="font-mono text-[10px] text-zinc-400">
                                    NEW →
                                  </span>
                                )}
                                <span
                                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${nextCfg.badgeClass}`}
                                >
                                  {nextCfg.label}
                                </span>
                              </div>
                            </td>
                            <td className="max-w-md px-4 py-3.5 align-top text-zinc-700 leading-relaxed">
                              {log.note}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Server-Side Pagination Footer */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-zinc-200/80 pt-3 sm:flex-row">
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    Menampilkan {startRow}–{endRow} dari {totalCount} entri
                    (Halaman {currentPage} / {totalPages})
                  </p>
                  <div className="flex items-center gap-2">
                    {currentPage > 1 ? (
                      <Link
                        href={buildPageHref(
                          {
                            q: activeSearch,
                            status: activeStatus,
                            role: activeRole,
                          },
                          currentPage - 1
                        )}
                      >
                        <Button variant="outline" size="sm">
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Sebelumnya</span>
                        </Button>
                      </Link>
                    ) : (
                      <Button variant="outline" size="sm" disabled>
                        <ChevronLeft className="h-3.5 w-3.5" />
                        <span>Sebelumnya</span>
                      </Button>
                    )}

                    {currentPage < totalPages ? (
                      <Link
                        href={buildPageHref(
                          {
                            q: activeSearch,
                            status: activeStatus,
                            role: activeRole,
                          },
                          currentPage + 1
                        )}
                      >
                        <Button variant="outline" size="sm">
                          <span>Berikutnya</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    ) : (
                      <Button variant="outline" size="sm" disabled>
                        <span>Berikutnya</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </DashboardShell>
    </React.Suspense>
  );
}
