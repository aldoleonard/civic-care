import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateReportForm } from "@/components/warga/create-report-form";

export const metadata: Metadata = {
  title: "Buat Laporan",
  description:
    "Formulir pelaporan kerusakan infrastruktur publik serta risiko penyakit dan sanitasi berbasis titik peta Kabupaten Cirebon.",
};

export default async function CreateCitizenReportPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const [categories, districts, activeReports] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ domain: "asc" }, { name: "asc" }],
      select: { id: true, name: true, domain: true },
    }),
    prisma.district.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        code: true,
        centerLat: true,
        centerLng: true,
      },
    }),
    prisma.report.findMany({
      where: {
        status: { in: ["SUBMITTED", "VERIFIED", "IN_PROGRESS"] },
      },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        ticketNumber: true,
        title: true,
        categoryId: true,
        latitude: true,
        longitude: true,
      },
    }),
  ]);

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Ringkasan Warga", href: "/warga/dashboard" },
        { label: "Buat Laporan" },
      ]}
    >
      <div className="space-y-8">
        <div className="space-y-3 border-b border-[#DCE4DF] pb-6">
          <Link
            href="/warga/dashboard"
            className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Ringkasan Laporan</span>
          </Link>

          <div>
            <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
              Buat Laporan Baru
            </h1>
            <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-[#4A5550] sm:text-base sm:leading-[1.6]">
              Laporkan kerusakan infrastruktur atau risiko kesehatan lingkungan
              lengkap dengan titik peta dan foto lapangan.
            </p>
          </div>
        </div>

        <CreateReportForm
          categories={categories}
          districts={districts}
          activeReports={activeReports}
        />
      </div>
    </DashboardShell>
  );
}
