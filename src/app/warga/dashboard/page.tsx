import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  FilePlus2,
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  ArrowRight,
  Inbox,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  title: "Ringkasan Laporan Warga | CivicCare Kabupaten Cirebon",
  description:
    "Pantau seluruh laporan kasus penyakit dan kesehatan lingkungan yang telah Anda kirimkan beserta progres penanganannya.",
};

export default async function WargaDashboardPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const reports = await prisma.report.findMany({
    where: { reporterId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true, domain: true } },
      district: { select: { name: true, code: true } },
    },
  });

  const total = reports.length;
  const waiting = reports.filter(
    (r) => r.status === "SUBMITTED" || r.status === "VERIFIED"
  ).length;
  const inProgress = reports.filter((r) => r.status === "IN_PROGRESS").length;
  const resolved = reports.filter((r) => r.status === "RESOLVED").length;

  const kpis = [
    {
      label: "Total Laporan Saya",
      value: total,
      icon: FileText,
      iconClass: "border-zinc-200 bg-zinc-50 text-zinc-700",
    },
    {
      label: "Menunggu / Terverifikasi",
      value: waiting,
      icon: Clock,
      iconClass: "border-sky-200 bg-sky-50 text-sky-700",
    },
    {
      label: "Sedang Ditangani",
      value: inProgress,
      icon: Activity,
      iconClass: "border-amber-200 bg-amber-50 text-amber-700",
    },
    {
      label: "Selesai Ditangani",
      value: resolved,
      icon: CheckCircle2,
      iconClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[{ label: "Ringkasan Laporan" }]}
      headerAction={
        <Link href="/warga/lapor">
          <Button variant="primary" size="sm" className="min-h-9">
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Buat Laporan</span>
          </Button>
        </Link>
      }
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            Ringkasan Laporan Saya
          </h1>
          <p className="mt-1 text-base text-zinc-600">
            Halo, {user.name}. Pantau perkembangan setiap laporan infrastruktur
            dan kasus kesehatan yang telah Anda kirimkan di Kabupaten Cirebon.
          </p>
        </div>
        <Link href="/warga/lapor" className="sm:hidden">
          <Button variant="primary" className="min-h-11 w-full">
            <FilePlus2 className="h-4 w-4" />
            <span>Laporkan Kasus Baru</span>
          </Button>
        </Link>
      </div>

      {/* Responsive 2/4-Col KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-zinc-500 sm:text-sm">
                      {item.label}
                    </p>
                    <p className="font-display text-3xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-4xl">
                      {item.value}
                    </p>
                  </div>
                  <div
                    className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-md border sm:flex ${item.iconClass}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Personal Reports List/Table */}
      <Card>
        <CardHeader className="border-b border-zinc-200/80 pb-3.5">
          <CardTitle className="text-sm font-semibold text-zinc-950">
            Daftar Proyek Laporan Anda
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 px-6 py-12 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                <Inbox className="h-5 w-5" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-950">
                Anda Belum Mengirimkan Laporan
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
                Menemukan potensi wabah DBD, sumber air tercemar, atau keluhan
                kesehatan lingkungan? Laporkan sekarang dengan pin peta.
              </p>
              <Link href="/warga/lapor" className="mt-4">
                <Button variant="primary" size="sm" className="min-h-10">
                  <FilePlus2 className="h-4 w-4" />
                  <span>Buat Laporan Pertama</span>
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
                        Kasus &amp; Kategori
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Kecamatan
                      </TableHead>
                      <TableHead className="text-xs font-medium text-zinc-500">
                        Prioritas &amp; SLA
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
                        <TableCell className="max-w-sm">
                          <p className="line-clamp-1 text-sm font-medium text-zinc-950">
                            {report.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                            <DomainBadge domain={report.category.domain} />
                            <span>{report.category.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-zinc-700">
                          {report.district.name}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="flex flex-col items-start gap-1">
                            <PriorityBadge priority={report.priority} />
                            <SLADeadlineBadge
                              targetDate={report.targetDate}
                              status={report.status}
                              resolvedAt={report.resolvedAt}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <StatusBadge status={report.status} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-right">
                          <Link href={`/warga/laporan/${report.id}`}>
                            <Button variant="outline" size="sm">
                              <span>Lacak Proyek</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Stacked Cards (Zero Horizontal Overflow) */}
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
                      <Link href={`/warga/laporan/${report.id}`}>
                        <Button variant="outline" size="sm" className="min-h-10">
                          <span>Lacak Proyek</span>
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
  );
}
