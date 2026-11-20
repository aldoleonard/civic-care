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
  title: "Master Wilayah Kecamatan | CivicCare Kabupaten Cirebon",
  description:
    "Manajemen data master kecamatan dan titik koordinat pusat Kabupaten Cirebon pada CivicCare.",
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
          { label: "Wilayah Kecamatan" },
        ]}
        headerAction={
          <Link href="/admin/master/categories">
            <Button variant="outline" size="sm">
              <Tags className="h-3.5 w-3.5" />
              <span>Kategori Penyakit</span>
            </Button>
          </Link>
        }
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            Master Wilayah Kecamatan Kabupaten Cirebon
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Kelola wilayah administratif kecamatan, kode wilayah, dan koordinat
            pusat untuk pengelompokan surveilans geospasial.
          </p>
        </div>

        <DistrictManager districts={districts} />
      </DashboardShell>
    </React.Suspense>
  );
}
