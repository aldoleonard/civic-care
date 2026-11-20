import * as React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Clock,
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
import { StateMachineStepper } from "@/components/reports/state-machine-stepper";
import { BeforeAfterPhotoComparator } from "@/components/reports/before-after-comparator";
import { AuditTrailTimeline } from "@/components/reports/audit-trail-timeline";
import { ReportDetailMap } from "@/components/maps/report-detail-map";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export const metadata: Metadata = {
  title: "Detail Proyek Laporan | CivicCare Warga",
  description:
    "Pelacakan status, prioritas, SLA, bukti penanganan, dan lini masa audit laporan warga Kabupaten Cirebon.",
};

interface CitizenReportDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CitizenReportDetailPage({
  params,
}: CitizenReportDetailPageProps) {
  const user = await requireRole(["WARGA", "PETUGAS", "ADMIN"]);
  const { id } = await params;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { name: true, domain: true } },
      district: { select: { name: true, code: true } },
      reporter: { select: { name: true } },
      assignedOfficer: { select: { name: true } },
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

  // SECURITY INVARIANT (Anti-IDOR — SECURITY.md SEC-TC-02):
  // A WARGA user may ONLY view their own submitted report.
  if (user.role === "WARGA" && report.reporterId !== user.id) {
    redirect("/unauthorized");
  }

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Ringkasan Laporan", href: "/warga/dashboard" },
        { label: report.ticketNumber, mono: true },
      ]}
      headerAction={
        <Link href="/warga/dashboard">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali</span>
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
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
              {formatDateTimeWIB(report.createdAt)}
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

        {report.status === "REJECTED" && report.rejectionReason && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Laporan Ditolak pada Tahap Verifikasi</AlertTitle>
            <AlertDescription>{report.rejectionReason}</AlertDescription>
          </Alert>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                {report.status === "RESOLVED"
                  ? "Perbandingan Dokumentasi Lapangan (Before vs After)"
                  : "Foto Bukti Laporan"}
              </CardTitle>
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

          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Deskripsi &amp; Patokan Lokasi
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                {report.description}
              </p>
              {report.addressDetail && (
                <div className="flex items-start gap-2 rounded-md border border-zinc-200/80 bg-zinc-100/70 px-3 py-2 text-xs text-zinc-700">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />
                  <span>{report.addressDetail}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Lini Masa Penanganan (Audit Trail)
              </CardTitle>
              <CardDescription>
                Catatan kronologis setiap pembaruan status proyek oleh petugas
                Dinas Kesehatan Kabupaten Cirebon.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <AuditTrailTimeline logs={report.auditLogs} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:sticky lg:top-20 lg:col-span-4">
          <Card>
            <CardHeader className="border-b border-zinc-200/80 pb-3.5">
              <CardTitle className="text-sm font-semibold text-zinc-950">
                Titik Koordinat Lokasi
              </CardTitle>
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
        </div>
      </div>
    </DashboardShell>
  );
}
