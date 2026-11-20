import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  CategoryManager,
  type CategoryRecordItem,
} from "@/components/admin/master/category-manager";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Master Kategori Layanan | CivicCare Kabupaten Cirebon",
  description:
    "Manajemen data master kategori Infrastruktur Publik serta Kesehatan & Sanitasi Kabupaten Cirebon pada CivicCare.",
};

export default async function AdminCategoriesPage() {
  const user = await requireRole(["ADMIN"]);

  const rawCategories = await prisma.category.findMany({
    orderBy: [{ domain: "asc" }, { isActive: "desc" }, { name: "asc" }],
    include: {
      _count: { select: { reports: true } },
    },
  });

  const categories: CategoryRecordItem[] = rawCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    domain: c.domain,
    description: c.description,
    icon: c.icon,
    isActive: c.isActive,
    reportCount: c._count.reports,
  }));

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Surveillance", href: "/admin/dashboard" },
          { label: "Master Kategori" },
        ]}
        headerAction={
          <Link href="/admin/master/districts">
            <Button variant="outline" size="sm">
              <Building2 className="h-3.5 w-3.5" />
              <span>Master Kecamatan</span>
            </Button>
          </Link>
        }
      >
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
            Master Kategori Infrastruktur &amp; Kesehatan
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Kelola kategori terpadu untuk domain Infrastruktur Publik dan
            Kesehatan &amp; Sanitasi Kabupaten Cirebon.
          </p>
        </div>

        <CategoryManager categories={categories} />
      </DashboardShell>
    </React.Suspense>
  );
}
