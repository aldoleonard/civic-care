import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  DistrictManager,
  type DistrictRecordItem,
} from "@/components/admin/master/district-manager";

export const metadata: Metadata = {
  title: "Master Wilayah",
  description:
    "Kelola data master kecamatan dan titik koordinat pusat Kabupaten Cirebon pada Civic Care.",
};

export default async function AdminDistrictsPage() {
  const user = await requireRole(["ADMIN"]);

  const rawDistricts = await prisma.district.findMany({
    orderBy: [{ isActive: "desc" }, { code: "asc" }],
    include: {
      _count: { select: { reports: true } },
    },
  });

  const districts: DistrictRecordItem[] = rawDistricts.map((d) => ({
    id: d.id,
    name: d.name,
    code: d.code,
    centerLat: d.centerLat,
    centerLng: d.centerLng,
    isActive: d.isActive,
    reportCount: d._count.reports,
  }));

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Master Wilayah" },
        ]}
      >
        <DistrictManager districts={districts} />
      </DashboardShell>
    </React.Suspense>
  );
}
