import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-guard";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BlogEditorForm } from "@/components/admin/blog/blog-editor-form";

export const metadata: Metadata = {
  title: "Tulis Buletin",
  description:
    "Susun dan terbitkan buletin edukasi kesehatan serta informasi layanan resmi Kabupaten Cirebon.",
};

export default async function AdminNewBlogPage() {
  const user = await requireRole(["ADMIN"]);

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <React.Suspense fallback={null}>
      <DashboardShell
        user={user}
        breadcrumbs={[
          { label: "Ringkasan Surveilans", href: "/admin/dashboard" },
          { label: "Kelola Buletin", href: "/admin/blog" },
          { label: "Tulis Buletin Baru" },
        ]}
      >
        <div className="space-y-8">
          <div className="space-y-3">
            <Link
              href="/admin/blog"
              className="civic-link-underline-tight inline-flex items-center gap-1.5 text-base font-semibold text-[#1B614B] transition-colors duration-150 hover:text-[#144B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B614B]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Kembali ke Daftar Buletin</span>
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#18201D] sm:text-3xl">
                Tulis Buletin Baru
              </h1>
              <p className="mt-2 max-w-[58ch] text-base leading-[1.6] text-[#4A5550]">
                Susun artikel edukasi atau kabar resmi Kabupaten Cirebon.
              </p>
            </div>
          </div>

          <BlogEditorForm mode="create" categories={categories} />
        </div>
      </DashboardShell>
    </React.Suspense>
  );
}
