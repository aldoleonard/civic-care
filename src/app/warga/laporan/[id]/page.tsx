import * as React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, Clock, MapPin, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { formatDateTimeWIB } from "@/lib/status-config";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBadge } from "@/components/reports/status-badge";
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

interface CitizenReportDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CitizenReportDetailPage({
  params,
}: CitizenReportDetailPageProps) {
  const user = await requireRole(["WARGA", "ADMIN"]);
  const { id } = await params;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      category: { select: { name: true } },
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

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Warga", href: "/warga/dashboard" },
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
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-semibold tabular-nums text-zinc-700">
                {report.ticketNumber}
              </span>
              <StatusBadge status={report.status} />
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
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <Card>
              <CardHeader className="border-b border-zinc-200/80 pb-3.5">
                <CardTitle>Dokumentasi Visual Lapangan</CardTitle>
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
                <CardTitle>Deskripsi &amp; Lokasi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                  {report.description}
                </p>
                {report.addressDetail && (
                  <div className="flex items-start gap-2 rounded-md border border-zinc-200/80 bg-zinc-50/80 px-3 py-2 text-xs text-zinc-700">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span>{report.addressDetail}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-zinc-200/80 pb-3.5">
                <CardTitle>Lini Masa Penanganan (Audit Trail)</CardTitle>
                <CardDescription>
                  Rekam jejak transparan setiap pembaruan status dari petugas.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <AuditTrailTimeline logs={report.auditLogs} />
              </CardContent>
            </Card>
          </div>

          <div className="lg:sticky lg:top-20 lg:col-span-4">
            <Card>
              <CardHeader className="border-b border-zinc-200/80 pb-3">
                <CardTitle>Titik Lokasi Peta</CardTitle>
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
    </React.Suspense>
  );
}
