import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Tag,
  User,
  Phone,
  Mail,
  HardHat,
  Clock,
  FileText,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { formatDateTimeWIB } from "@/lib/status-meta";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/reports/status-badge";
import { DomainBadge } from "@/components/reports/domain-badge";
import { PriorityBadge } from "@/components/reports/priority-badge";
import { SLADeadlineBadge } from "@/components/reports/sla-deadline-badge";
import { StateMachineStepper } from "@/components/reports/state-machine-stepper";
import { BeforeAfterPhotoComparator } from "@/components/reports/before-after-comparator";
import { AuditTrailTimeline } from "@/components/reports/audit-trail-timeline";
import { ReportDetailMap } from "@/components/maps/report-detail-map";
import { OfficerActionPanel } from "@/components/petugas/officer-action-panel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Inspeksi & Eksekusi Proyek | CivicCare Petugas",
  description:
    "Halaman inspeksi bukti lapangan, penetapan prioritas & SLA, serta eksekusi transisi status proyek surveilans Kabupaten Cirebon.",
};

interface OfficerReportDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OfficerReportDetailPage({
  params,
}: OfficerReportDetailPageProps) {
  const user = await requireRole(["PETUGAS", "ADMIN"]);
  const { id } = await params;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { name: true, slug: true, domain: true } },
      district: { select: { name: true, code: true } },
      reporter: { select: { name: true, email: true, phone: true } },
      assignedOfficer: { select: { name: true, email: true } },
      auditLogs: {
        orderBy: { createdAt: "asc" },
        include: {
          actor: { select: { name: true, role: true } },
        },
      },
    },
  });

  if (!report) {
    notFound();
  }

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Antrean Work Order", href: "/petugas/queue" },
        { label: report.ticketNumber, mono: true },
      ]}
      headerAction={
        <Link href="/petugas/queue">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali</span>
          </Button>
        </Link>
      }
    >
      {/* Top Project Header & Stepper */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/petugas/queue"
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Antrean</span>
            </Link>
            <span className="text-zinc-300">/</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-zinc-700">
              {report.ticketNumber}
            </span>
            <DomainBadge domain={report.category.domain} />
            <StatusBadge status={report.status} />
            <PriorityBadge priority={report.priority} />
            <SLADeadlineBadge
              targetDate={report.targetDate}
              status={report.status}
              resolvedAt={report.resolvedAt}
            />
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            {report.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-zinc-400" />
              {report.category.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-zinc-400" />
              {report.district.name} ({report.district.code})
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="h-3.5 w-3.5 text-zinc-400" />
              Dilaporkan {formatDateTimeWIB(report.createdAt)}
            </span>
          </div>
        </div>

        <StateMachineStepper
          status={report.status}
          createdAt={report.createdAt}
          verifiedAt={report.verifiedAt}
          inProgressAt={report.inProgressAt}
          resolvedAt={report.resolvedAt}
          rejectedAt={report.rejectedAt}
          rejectionReason={report.rejectionReason}
        />
      </div>

      {/* Responsive Split: Mobile puts Action Panel accessible cleanly; Desktop 8/4 sticky split */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Right Action Panel placed first on mobile via order-1, right col on desktop via lg:order-2 */}
        <div className="order-1 space-y-4 lg:sticky lg:top-20 lg:order-2 lg:col-span-4">
          <OfficerActionPanel
            reportId={report.id}
            ticketNumber={report.ticketNumber}
            currentStatus={report.status}
            currentPriority={report.priority}
          />

          {/* Milestone & SLA Telemetry Card */}
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Telemetri Proyek &amp; SLA
              </CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-zinc-200/70 pt-1 text-xs">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Domain Layanan</span>
                <DomainBadge domain={report.category.domain} />
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Prioritas</span>
                <PriorityBadge priority={report.priority} />
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Target SLA</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {formatDateTimeWIB(report.targetDate)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Dilaporkan</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {formatDateTimeWIB(report.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Diverifikasi</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {formatDateTimeWIB(report.verifiedAt)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Mulai Ditangani</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {formatDateTimeWIB(report.inProgressAt)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-zinc-500">Diselesaikan</span>
                <span className="font-mono tabular-nums text-zinc-900">
                  {formatDateTimeWIB(report.resolvedAt)}
                </span>
              </div>
              {report.rejectedAt && (
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-rose-600">Ditolak</span>
                  <span className="font-mono tabular-nums text-rose-700">
                    {formatDateTimeWIB(report.rejectedAt)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Left 8 Cols Inspection Details */}
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-8">
          {/* Evidence Photo / Before-After Comparator */}
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                {report.status === "RESOLVED"
                  ? "Perbandingan Dokumentasi Lapangan (Before vs After)"
                  : "Dokumentasi Bukti Laporan Warga"}
              </CardTitle>
              <CardDescription>
                {report.status === "RESOLVED"
                  ? "Bukti kondisi awal warga dibandingkan dengan foto hasil penanganan lapangan."
                  : "Foto bukti kondisi lapangan sebagai dasar verifikasi triase petugas."}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <BeforeAfterPhotoComparator
                status={report.status}
                title={report.title}
                evidenceImageUrl={report.evidenceImageUrl}
                resolutionImageUrl={report.resolutionImageUrl}
                reporterName={report.reporter.name}
                officerName={report.assignedOfficer?.name}
                createdAt={report.createdAt}
                resolvedAt={report.resolvedAt}
                resolutionNote={report.resolutionNote}
              />
            </CardContent>
          </Card>

          {/* Report Description, Address & PIC/Reporter Info */}
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
                <FileText className="h-4 w-4 text-zinc-500" />
                Detail Proyek &amp; Penanggung Jawab (PIC)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-zinc-500">
                  Deskripsi Kondisi Lapangan
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                  {report.description}
                </p>
              </div>

              {report.addressDetail && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-zinc-500">
                    Detail Alamat / Patokan Lokasi
                  </p>
                  <div className="flex items-start gap-2 rounded-md border border-zinc-200/80 bg-zinc-100/70 px-3 py-2 text-sm text-zinc-700">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                    <span>{report.addressDetail}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 border-t border-zinc-200/80 pt-4 sm:grid-cols-2">
                <div className="space-y-1.5 rounded-md border border-zinc-200/80 bg-zinc-50/70 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Pelapor (Warga)
                  </p>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950">
                    <User className="h-3.5 w-3.5 text-zinc-400" />
                    {report.reporter.name}
                  </p>
                  <p className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                    <Mail className="h-3 w-3 text-zinc-400" />
                    {report.reporter.email}
                  </p>
                  {report.reporter.phone && (
                    <p className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-zinc-500">
                      <Phone className="h-3 w-3 text-zinc-400" />
                      {report.reporter.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 rounded-md border border-zinc-200/80 bg-zinc-50/70 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    Petugas PIC Proyek
                  </p>
                  {report.assignedOfficer ? (
                    <>
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-950">
                        <HardHat className="h-3.5 w-3.5 text-amber-600" />
                        {report.assignedOfficer.name}
                      </p>
                      <p className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                        <Mail className="h-3 w-3 text-zinc-400" />
                        {report.assignedOfficer.email}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      Belum ada Petugas PIC. Verifikasi laporan untuk mengambil
                      kepemilikan proyek.
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Read-Only Kabupaten Cirebon Mini-Map */}
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Titik Koordinat Lokasi (Kabupaten Cirebon)
              </CardTitle>
              <CardDescription>
                Lokasi tepat yang ditandai warga pada peta OpenStreetMap.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <ReportDetailMap
                latitude={report.latitude}
                longitude={report.longitude}
                status={report.status}
                ticketNumber={report.ticketNumber}
                title={report.title}
              />
            </CardContent>
          </Card>

          {/* Immutable Audit Trail Timeline */}
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-sm font-semibold text-zinc-950">
                    Riwayat Audit Trail (Immutable Ledger)
                  </CardTitle>
                  <CardDescription>
                    Catatan kronologis permanen setiap perubahan status proyek.
                  </CardDescription>
                </div>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-zinc-600">
                  {report.auditLogs.length} entri
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-5">
              <AuditTrailTimeline logs={report.auditLogs} />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
