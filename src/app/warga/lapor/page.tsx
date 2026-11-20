import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateReportForm } from "@/components/warga/create-report-form";

export const metadata: Metadata = {
  title: "Buat Laporan Publik & Kesehatan | CivicCare Kabupaten Cirebon",
  description:
    "Formulir pelaporan kerusakan infrastruktur publik serta risiko penyakit dan sanitasi berbasis titik peta Kabupaten Cirebon.",
};

export default async function CreateCitizenReportPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const [categories, districts] = await Promise.all([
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
  ]);

  return (
    <DashboardShell
      user={user}
      breadcrumbs={[
        { label: "Ringkasan Laporan", href: "/warga/dashboard" },
        { label: "Laporkan Kasus" },
      ]}
    >
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
          Buat Laporan Layanan Publik &amp; Kesehatan
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Laporkan kerusakan infrastruktur publik maupun indikasi risiko
          penyakit/sanitasi dengan titik peta Kabupaten Cirebon dan foto bukti
          untuk ditindaklanjuti petugas.
        </p>
      </div>

      <CreateReportForm categories={categories} districts={districts} />
    </DashboardShell>
  );
}
