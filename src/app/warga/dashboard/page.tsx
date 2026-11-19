import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  PlusCircle,
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  ArrowRight,
  Inbox,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { formatDateTimeWIB } from "@/lib/status-config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/reports/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Dashboard Warga | CivicCare",
  description:
    "Pantau seluruh laporan infrastruktur yang telah Anda kirimkan dan lacak lini masa tindak lanjut petugas.",
};

export default async function WargaDashboardPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const reports = await prisma.report.findMany({
    where: { reporterId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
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
      icon: Wrench,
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
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[{ label: "Ringkasan Warga" }]}
        headerAction={
          <Link href="/warga/lapor">
            <Button variant="primary" size="sm">
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Buat Laporan</span>
            </Button>
          </Link>
        }
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
              Ringkasan Laporan Saya
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Halo, {user.name}. Pantau perkembangan setiap tiket laporan
              fasilitas publik yang telah Anda kirimkan.
            </p>
          </div>
          <Link href="/warga/lapor">
            <Button variant="primary" size="sm">
              <PlusCircle className="h-4 w-4" />
              <span>+ Buat Laporan Baru</span>
            </Button>
          </Link>
        </div>

        {/* 4-Card KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-zinc-500">
                        {item.label}
                      </p>
                      <p className="font-mono text-2xl font-semibold tabular-nums tracking-tight text-zinc-950">
                        {item.value}
                      </p>
                    </div>
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${item.iconClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Personal Reports Table */}
        <Card>
          <CardHeader className="border-b border-zinc-200/80 pb-3.5">
            <CardTitle>Daftar Tiket Laporan Anda</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            {reports.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-12 text-center">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-400">
                  <Inbox className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-zinc-950">
                  Anda Belum Mengirimkan Laporan
                </h3>
                <p className="mt-1 max-w-sm text-xs text-zinc-500">
                  Temukan kerusakan jalan, lampu jalan padam, atau drainase
                  tersumbat? Laporkan langsung dengan pin lokasi peta.
                </p>
                <Link href="/warga/lapor" className="mt-4">
                  <Button variant="primary" size="sm">
                    <PlusCircle className="h-4 w-4" />
                    <span>Buat Laporan Pertama</span>
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-zinc-200/80">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-zinc-200/80 bg-zinc-50/80 text-xs text-zinc-500">
                      <th className="px-4 py-3 font-medium">Nomor Tiket</th>
                      <th className="px-4 py-3 font-medium">
                        Judul &amp; Kategori
                      </th>
                      <th className="px-4 py-3 font-medium">Wilayah</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Tanggal Lapor</th>
                      <th className="px-4 py-3 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 bg-white">
                    {reports.map((report) => (
                      <tr
                        key={report.id}
                        className="transition-colors hover:bg-zinc-50/70"
                      >
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium tabular-nums text-zinc-700">
                          {report.ticketNumber}
                        </td>
                        <td className="max-w-md px-4 py-3.5">
                          <p className="line-clamp-1 font-medium text-zinc-950">
                            {report.title}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {report.category.name}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-zinc-700">
                          {report.district.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <StatusBadge status={report.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-zinc-500">
                          {formatDateTimeWIB(report.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <Link href={`/warga/laporan/${report.id}`}>
                            <Button variant="outline" size="sm">
                              <span>Lacak Tiket</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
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
