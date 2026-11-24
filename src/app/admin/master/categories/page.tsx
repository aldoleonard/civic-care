import * as React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  CategoryManager,
  type CategoryRecordItem,
} from "@/components/admin/master/category-manager";

export const metadata: Metadata = {
  title: "Master Kategori",
  description:
    "Kelola data master kategori Infrastruktur Publik serta Kesehatan & Sanitasi Kabupaten Cirebon pada Civic Care.",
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
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Master Kategori" },
        ]}
      >
        <CategoryManager categories={categories} />
      </DashboardShell>
    </React.Suspense>
  );
}
