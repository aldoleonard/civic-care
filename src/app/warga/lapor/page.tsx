import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CreateReportForm } from "@/components/warga/create-report-form";

export const metadata: Metadata = {
  title: "Buat Laporan Geospasial | CivicCare Warga",
  description:
    "Formulir pelaporan kerusakan fasilitas publik dengan pin koordinat peta dan foto bukti lapangan.",
};

export default async function CreateCitizenReportPage() {
  const user = await requireRole(["WARGA", "ADMIN"]);

  const [categories, districts] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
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
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Warga", href: "/warga/dashboard" },
          { label: "Buat Laporan Baru" },
        ]}
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            Buat Laporan Infrastruktur Baru
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Tandai titik lokasi di peta, unggah foto bukti kondisi kerusakan,
            dan pantau penanganannya secara transparan.
          </p>
        </div>

        <CreateReportForm categories={categories} districts={districts} />
      </DashboardShell>
    </React.Suspense>
  );
}
