import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { FilePlus2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  CitizenReportList,
  type CitizenReportListItem,
} from "@/components/warga/citizen-report-list";

export const metadata: Metadata = {
  title: "Ringkasan Warga",
  description:
    "Pantau seluruh laporan infrastruktur dan kesehatan lingkungan yang telah Anda kirimkan beserta progres penanganannya.",
};

function formatShortName(rawName: string): string {
  return rawName.replace(/\s*\([^)]*\)\s*/g, "").trim() || rawName;
}

export default async function WargaDashboardPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const rawReports = await prisma.report.findMany({
    where: { reporterId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true, domain: true } },
      district: { select: { name: true, code: true } },
    },
  });

  const reports: CitizenReportListItem[] = rawReports.map((r) => ({
    id: r.id,
    ticketNumber: r.ticketNumber,
    title: r.title,
    status: r.status,
    priority: r.priority,
    categoryName: r.category.name,
    categoryDomain: r.category.domain,
    districtName: r.district.name,
    targetDate: r.targetDate ? r.targetDate.toISOString() : null,
    resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
  }));

  const total = reports.length;
  const waiting = reports.filter(
    (r) => r.status === "SUBMITTED" || r.status === "VERIFIED"
  ).length;
  const inProgress = reports.filter((r) => r.status === "IN_PROGRESS").length;
  const resolved = reports.filter((r) => r.status === "RESOLVED").length;

  const kpis = [
    {
      label: "Total Laporan",
      sublabel: "Seluruh tiket Anda",
      value: total,
      dotColor: "#14362B",
      valueClass: "text-[#18201D]",
    },
    {
      label: "Menunggu",
      sublabel: "Verifikasi awal petugas",
      value: waiting,
      dotColor: "#0284C7",
      valueClass: "text-[#18201D]",
    },
    {
      label: "Ditangani",
      sublabel: "Petugas di lapangan",
      value: inProgress,
      dotColor: "#D97706",
      valueClass: "text-[#18201D]",
    },
    {
      label: "Selesai",
      sublabel: "Tuntas dengan bukti foto",
      value: resolved,
      dotColor: "#1B614B",
      valueClass: "text-[#1B614B]",
    },
  ];

  return (
    <DashboardShell user={user} breadcrumbs={[{ label: "Ringkasan Warga" }]}>
      <div className="space-y-10">
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
              Ringkasan Laporan Saya
            </h1>
            <p className="mt-2 max-w-[58ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
              Halo, {formatShortName(user.name)}. Pantau progres laporan
              infrastruktur dan kesehatan Anda.
            </p>
          </div>

          <Link
            href="/warga/lapor"
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#1B614B] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B] sm:w-auto"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden="true" />
            <span>Buat Laporan Baru</span>
          </Link>
        </div>

        {/* Open Editorial 4-Column Stat Strip (Matches Admin & Petugas Rhythm) */}
        <section
          aria-label="Ringkasan Laporan"
          className="grid grid-cols-2 gap-x-5 gap-y-6 border-y border-[#DCE4DF] py-6 sm:gap-x-8 sm:gap-y-7 sm:py-7 xl:grid-cols-4"
        >
          {kpis.map((item, idx) => (
            <div
              key={item.label}
              className={`flex flex-col justify-between gap-1.5 sm:gap-2 ${
                idx > 0 ? "xl:border-l xl:border-[#DCE4DF] xl:pl-8" : ""
              }`}
            >
              <p className="flex items-center gap-2 text-[13px] font-semibold leading-snug text-[#4A5550] sm:text-sm">
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 aspect-square rounded-full"
                  style={{ backgroundColor: item.dotColor }}
                />
                <span>{item.label}</span>
              </p>
              <p
                className={`font-display text-[26px] font-bold leading-tight tabular-nums tracking-tight sm:text-3xl xl:text-4xl ${item.valueClass}`}
              >
                {item.value}
              </p>
              <p className="text-xs text-[#4A5550] sm:text-sm">
                {item.sublabel}
              </p>
            </div>
          ))}
        </section>

        {/* Filterable Citizen Report Table */}
        <CitizenReportList reports={reports} />
      </div>
    </DashboardShell>
  );
}
