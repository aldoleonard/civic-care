import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Tags } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  DistrictManager,
  type DistrictRecordItem,
} from "@/components/admin/master/district-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Master Wilayah / Kecamatan | CivicCare Admin",
  description:
    "Manajemen data master wilayah kecamatan dan titik koordinat pusat pada CivicCare.",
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
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Master Wilayah" },
        ]}
        headerAction={
          <Link href="/admin/master/categories">
            <Button variant="outline" size="sm">
              <Tags className="h-3.5 w-3.5" />
              <span>Master Kategori</span>
            </Button>
          </Link>
        }
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            Master Data Wilayah / Kecamatan
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Kelola wilayah administratif, kode kecamatan, dan koordinat pusat
            untuk pengelompokan laporan geospasial.
          </p>
        </div>

        <DistrictManager districts={districts} />
      </DashboardShell>
    </React.Suspense>
  );
}
